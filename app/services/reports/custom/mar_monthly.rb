# frozen_string_literal: true

module Reports
  module Custom
    class MarMonthly < Base
      MEDICATION_WIDTH = 150
      TIME_WIDTH = 42

      def self.category
        "medications"
      end

      def self.phi?
        true
      end

      def self.authorized?(user)
        Flipper.enabled?(:medication_administration, user) && Pundit.policy!(user, Mar::Administration).index?
      end

      def self.filters
        {
          "client_id" => { label: "Client", type: :client, required: true },
          "date_range" => { label: "Month (from start date)", type: :date_range, default: :current_month },
        }
      end

      def build
        content = Pdf::Document.build(title: "Medication Administration Record", user: user, page_layout: :landscape) do |pdf|
          pdf.draw_title_banner
          render_header(pdf)
          render_grid(pdf)
          render_legend(pdf)
          render_prn(pdf)
          render_signatures(pdf)
        end

        {
          content: content,
          filename: "mar-#{client.slug.presence || client.id}-#{board.month.strftime('%Y-%m')}.pdf",
          content_type: "application/pdf",
        }
      end

      private

      attr_reader :client

      def authorize!
        @client = Pundit.policy_scope!(user, Client).includes(:allergies, :person).find(params.fetch("client_id"))
        raise Pundit::NotAuthorizedError, "not allowed to export this MAR" unless Mar::Access.new(user).view?(client)
      rescue ActiveRecord::RecordNotFound
        raise Pundit::NotAuthorizedError, "not allowed to export this MAR"
      end

      def board
        @board ||= Mar::MonthBoard.new(client:, month: params.fetch("date_range").begin)
      end

      def render_header(pdf)
        pdf.field_row("Client", client.name, "Month", board.month.strftime("%B %Y"))
        pdf.field_row("Date of Birth", Formatters.date(client.person&.dob), "Time Zone", Mar.time_zone.name)
        allergies = client.allergies.map(&:name).join(", ").presence || "No known allergies"
        pdf.field_row("Allergies", allergies)
      end

      def render_grid(pdf)
        pdf.section("Scheduled Doses")
        rows = board.rows
        if rows.empty?
          pdf.paragraph("No scheduled doses this month.")
          return
        end

        doses = board.doses.index_by(&:id)
        days = board.days
        headers = ["Medication", "Time"] + days.map { |day| day.day.to_s }
        body = rows.map { |row|
          [medication_label(board.prescriptions[row[:prescription_id]]), Mar.wall_clock(row[:clock])] +
            days.map { |day| cell_code(doses[row[:cells][day.iso8601]]) }
        }
        day_width = (pdf.content_width - MEDICATION_WIDTH - TIME_WIDTH) / days.size
        pdf.grid(headers, body, column_widths: [MEDICATION_WIDTH, TIME_WIDTH] + ([day_width] * days.size), size: 6)
      end

      def render_legend(pdf)
        pdf.move_down 4
        pdf.paragraph(
          "Initials = given (* = recorded after the window). R = refused, H = held, NA = not available, " \
          "A = client away, M = missed, V = voided entry replaced.",
        )
      end

      def render_prn(pdf)
        pdf.section("As-Needed Administrations")
        administrations = board.prn_administrations
        if administrations.empty?
          pdf.paragraph("No as-needed doses this month.")
          return
        end

        pdf.grid(
          ["When", "Medication", "Outcome", "Reason", "Effectiveness", "By", "Witness"],
          administrations.map { |administration|
            [
              Mar.day_and_clock(administration.occurred_at),
              medication_label(administration.prescription),
              outcome_label(administration),
              administration.prn_reason.presence || administration.reason,
              administration.prn_effectiveness&.humanize,
              administration.administered_by&.name,
              administration.witness&.name,
            ].map { |value| value.presence || blank }
          },
        )
      end

      def render_signatures(pdf)
        staff = (board.doses.flat_map(&:administrations) + board.prn_administrations)
          .filter_map(&:administered_by).uniq(&:id).sort_by(&:name)
        return if staff.empty?

        pdf.section("Staff Initials")
        pdf.grid(["Initials", "Name"], staff.map { |employee| [initials(employee), employee.name] }, column_widths: [60, 240])
      end

      def cell_code(dose)
        return "" if dose.nil?

        administration = dose.current_administration
        return Mar::Dose::STATUS_CODES.fetch(dose.status) unless dose.given? && administration

        code = initials(administration.administered_by)
        code = "#{code}*" if administration.late?
        code = "#{code} V" if administration.replaces_id
        code
      end

      def outcome_label(administration)
        label = administration.outcome.humanize
        administration.voided? ? "#{label} (voided: #{administration.void_reason})" : label
      end

      def medication_label(prescription)
        return blank if prescription.nil?

        dosage = prescription.dosage
        dose = [dosage&.amount&.to_s("F")&.delete_suffix(".0"), dosage&.amount_unit].compact.join(" ")
        [prescription.medication&.name, dose.presence, dosage&.administration_method&.humanize].compact.join(" - ")
      end

      def initials(employee)
        return "?" if employee.nil?

        employee.name.to_s.split.pluck(0).join.upcase.first(3)
      end
    end
  end
end
