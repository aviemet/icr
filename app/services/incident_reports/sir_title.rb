module IncidentReports
  class SirTitle
    DAYJS_TOKENS = {
      "YYYY" => "%Y",
      "YY" => "%y",
      "MMMM" => "%B",
      "MMM" => "%b",
      "MM" => "%m",
      "M" => "%-m",
      "DD" => "%d",
      "D" => "%-d",
      "HH" => "%H",
      "H" => "%-H",
      "hh" => "%I",
      "h" => "%-I",
      "mm" => "%M",
      "m" => "%-M",
      "ss" => "%S",
      "s" => "%-S",
      "A" => "%p",
      "a" => "%P",
    }.freeze
    DAYJS_TOKEN_PATTERN = /#{DAYJS_TOKENS.keys.join('|')}/
    DATE_TOKEN_PATTERN = %r{\{(incident_date|incident_time|report_date)(?::([YMDHhmsAa\-/ :,]+))?\}}

    def self.call(incident_report:, regional_center: nil, template: Setting.sir_title_format)
      new(incident_report: incident_report, regional_center: regional_center, template: template).call
    end

    def initialize(incident_report:, regional_center: nil, template: Setting.sir_title_format)
      @incident_report = incident_report
      @regional_center = regional_center
      @template = template
    end

    def call
      result = template.to_s.dup
      vars.each do |key, value|
        result.gsub!("{#{key}}", value.to_s)
      end
      result.gsub!(DATE_TOKEN_PATTERN) do
        format_date_token(Regexp.last_match(1), Regexp.last_match(2))
      end
      sanitize(result).presence || "SIR"
    end

    private

    attr_reader :incident_report, :regional_center, :template

    def vars
      names = name_parts
      {
        client_name: names[:client_name],
        first_name: names[:first_name],
        last_name: names[:last_name],
        first_initial: names[:first_initial],
        last_initial: names[:last_initial],
        client_uci: incident_report.client_uci.to_s,
        regional_center: regional_center&.name.presence || "Internal",
      }
    end

    def name_parts
      full_name = (incident_report.client_name.presence || incident_report.client&.person&.name).to_s.squish
      parts = full_name.split
      first_name = parts.first.to_s
      last_name = parts.length > 1 ? parts.last.to_s : ""
      {
        client_name: full_name,
        first_name: first_name,
        last_name: last_name,
        first_initial: first_name.first.to_s.upcase,
        last_initial: last_name.first.to_s.upcase,
      }
    end

    def format_date_token(key, format)
      time = date_time_for(key)
      return "" if time.blank?

      pattern = format.presence || default_format_for(key)
      time.strftime(to_strftime(pattern))
    end

    def date_time_for(key)
      case key
      when "incident_date", "incident_time"
        incident_report.occurred_at&.in_time_zone
      when "report_date"
        incident_report.report_date&.in_time_zone || incident_report.reported_at&.in_time_zone
      end
    end

    def default_format_for(key)
      key == "incident_time" ? "h:mm A" : "MMMM D, YYYY"
    end

    def to_strftime(format)
      format.gsub(DAYJS_TOKEN_PATTERN) { |token| DAYJS_TOKENS.fetch(token) }
    end

    def sanitize(value)
      value.to_s.gsub(%r{[/\\*?"<>|\r\n]+}, " ").squish
    end
  end
end
