# frozen_string_literal: true

module Reports
  module Custom
    class ControlledLedger < Base
      def self.category
        "medications"
      end

      def self.phi?
        true
      end

      def self.authorized?(user)
        Flipper.enabled?(:medication_administration, user) && Pundit.policy!(user, Mar::InventoryEntry).index?
      end

      def self.filters
        {
          "client_id" => { label: "Client", type: :client, required: true },
          "date_range" => { label: "Dates", type: :date_range, default: :current_month },
        }
      end

      def build
        content = Pdf::Document.build(title: "Controlled Substance Ledger", user: user) do |pdf|
          pdf.draw_title_banner
          pdf.field_row("Client", client.name, "Period", period_label)
          prescriptions.each { |prescription| render_prescription(pdf, prescription) }
          pdf.paragraph("This client has no supply-tracked orders.") if prescriptions.empty?
          render_counts(pdf)
        end

        {
          content: content,
          filename: "controlled-ledger-#{client.slug.presence || client.id}-#{range_start.strftime('%Y%m%d')}.pdf",
          content_type: "application/pdf",
        }
      end

      private

      attr_reader :client

      def authorize!
        @client = Pundit.policy_scope!(user, Client).includes(:person).find(params.fetch("client_id"))
        raise Pundit::NotAuthorizedError, "not allowed to export this ledger" unless Mar::Access.new(user).view?(client)
      rescue ActiveRecord::RecordNotFound
        raise Pundit::NotAuthorizedError, "not allowed to export this ledger"
      end

      def range_start
        params.fetch("date_range").begin.in_time_zone(Mar.time_zone).beginning_of_day
      end

      def range_end
        params.fetch("date_range").end.in_time_zone(Mar.time_zone).end_of_day
      end

      def period_label
        "#{Formatters.date(range_start)} - #{Formatters.date(range_end)}"
      end

      def prescriptions
        @prescriptions ||= client.prescriptions.inventory_tracked.includes(:medication, :dosage).order(:created_at).to_a
      end

      def render_prescription(pdf, prescription)
        heading = [prescription.medication&.name, schedule_label(prescription)].compact.join(" - ")
        pdf.section(heading)
        entries = prescription.mar_inventory_entries
          .where(occurred_at: range_start..range_end)
          .includes(performed_by: :person, witness: :person)
          .ledger_order
          .to_a
        opening = prescription.mar_inventory_entries.where(occurred_at: ...range_start).sum(:quantity)
        pdf.label_value_line([
          ["Opening Balance", quantity(opening)],
          ["Closing Balance", quantity(opening + entries.sum(&:quantity))],
        ])
        pdf.move_down 4
        if entries.empty?
          pdf.paragraph("No ledger entries in this period.")
          return
        end

        pdf.grid(
          ["When", "Type", "Quantity", "Balance", "By", "Witness", "Note"],
          entries.map { |entry|
            [
              Mar.day_and_clock(entry.occurred_at),
              entry.kind.humanize,
              quantity(entry.quantity, signed: true),
              quantity(entry.balance_after),
              entry.performed_by&.name,
              entry.witness&.name,
              [entry.source, entry.reason].compact_blank.join(" - "),
            ].map { |value| value.presence || blank }
          },
        )
      end

      def render_counts(pdf)
        counts = client.mar_counts.where(occurred_at: range_start..range_end).ordered
          .includes(lines: { prescription: :medication }, counted_by: :person, witness: :person).to_a
        pdf.section("Witnessed Counts")
        if counts.empty?
          pdf.paragraph("No counts in this period.")
          return
        end

        rows = counts.flat_map { |count|
          count.lines.map { |line|
            [
              Mar.day_and_clock(count.occurred_at),
              line.prescription.medication&.name,
              quantity(line.expected),
              quantity(line.counted),
              line.discrepancy? ? quantity(line.discrepancy, signed: true) : "0",
              [count.counted_by&.name, count.witness&.name].compact.join(" / "),
              line_status(line),
            ].map { |value| value.presence || blank }
          }
        }
        pdf.grid(["When", "Medication", "Expected", "Counted", "Difference", "Counted / Witness", "Status"], rows)
      end

      def line_status(line)
        return "Balanced" unless line.discrepancy?
        return "Resolved: #{line.resolution}" if line.resolved?

        "Open: #{line.explanation}"
      end

      def schedule_label(prescription)
        prescription.controlled_schedule ? "Schedule #{prescription.controlled_schedule.upcase}" : nil
      end

      def quantity(value, signed: false)
        number = value.to_d
        text = number.to_s("F").delete_suffix(".0")
        signed && number.positive? ? "+#{text}" : text
      end
    end
  end
end
