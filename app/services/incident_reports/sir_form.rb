module IncidentReports
  class SirForm
    ROOT = Rails.root.join("lib/incident_reports/sir_forms")
    CURRENT_CODE = "rceb".freeze
    CURRENT_REVISION = "3.19.26".freeze

    class MissingCatalog < StandardError; end

    attr_reader :snapshot

    def self.current
      load(CURRENT_CODE, CURRENT_REVISION)
    end

    def self.load(code, revision)
      path = ROOT.join(code.to_s, "#{revision}.json")
      raise MissingCatalog, path.to_s unless path.file?

      from_snapshot(JSON.parse(path.read))
    end

    def self.from_snapshot(snapshot)
      new(snapshot)
    end

    def self.for_report(report)
      snapshot = report.sir_form_snapshot
      return from_snapshot(snapshot) if snapshot.present?

      if report.sir_form_code.present? && report.sir_form_revision.present?
        return load(report.sir_form_code, report.sir_form_revision)
      end

      current
    end

    def initialize(snapshot)
      @snapshot = snapshot.deep_stringify_keys
    end

    def code
      snapshot.fetch("code")
    end

    def revision
      snapshot.fetch("revision")
    end

    def type_groups
      snapshot.fetch("type_groups")
    end

    def option_lists
      snapshot.fetch("option_lists")
    end

    def agencies
      snapshot.fetch("agencies")
    end

    def answer_fields
      snapshot.fetch("answer_fields")
    end

    def answer_keys
      answer_fields.map { |field| field.fetch("key") }
    end

    def type_keys
      type_groups.flat_map { |group| group.fetch("options").map { |option| option.fetch("value") } }
    end

    def option_values(list_name)
      Array(option_lists[list_name.to_s]).map { |option| option.fetch("value") }
    end

    def category_name_for(keys)
      Array(keys).filter_map { |key| category_for_type(key.to_s) }.first
    end

    def type_label(value)
      type_groups.each do |group|
        match = group.fetch("options").find { |option| option.fetch("value") == value.to_s }
        return match.fetch("label") if match
      end
      value.to_s
    end

    def option_label(list_name, value)
      return if value.blank?

      match = Array(option_lists[list_name.to_s]).find { |option| option.fetch("value") == value.to_s }
      match ? match.fetch("label") : value.to_s
    end

    def field_kind(key)
      field = answer_fields.find { |entry| entry.fetch("key") == key.to_s }
      field&.fetch("kind")
    end

    private

    def category_for_type(key)
      type_groups.each do |group|
        values = group.fetch("options").map { |option| option.fetch("value") }
        next unless values.include?(key)

        mapped = group["category_for_key"]
        return mapped[key] if mapped.is_a?(Hash) && mapped[key].present?

        return group["category"]
      end
      nil
    end
  end
end
