# frozen_string_literal: true

module Reports
  module Custom
    class ClientHealthPassport < Base
      ASSISTANCE_LABELS = {
        "independent" => "Independent",
        "supervision" => "Supervision / prompting",
        "some_assistance" => "Some assistance",
        "extensive_assistance" => "Extensive assistance",
        "total_assistance" => "Total assistance",
      }.freeze

      def self.category
        "clients"
      end

      def self.phi?
        true
      end

      def self.authorized?(user)
        Pundit.policy!(user, Client).index?
      end

      def self.filters
        {
          "client_id" => { label: "Client", type: :client, required: true },
        }
      end

      def build
        content = Pdf::Document.build(title: "Health Passport", user: user) do |pdf|
          render_header(pdf)
          render_health_facts(pdf)
          render_matching_tags(pdf)
          render_activities(pdf, "Activities of Daily Living", Client::HealthPassportAdl::ADL_ACTIVITIES)
          render_activities(pdf, "Instrumental Activities of Daily Living", Client::HealthPassportAdl::IADL_ACTIVITIES)
          render_support_notes(pdf)
        end

        {
          content: content,
          filename: filename,
          content_type: "application/pdf",
        }
      end

      private

      attr_reader :client, :passport

      def authorize!
        client_id = params.fetch("client_id")
        @client = Pundit.policy_scope!(user, Client)
          .includes(
            :allergies,
            :diagnoses,
            :matching_tags,
            { doctors: :person },
            { health_passport: :adl_entries },
          )
          .find(client_id)
        raise Pundit::NotAuthorizedError, "not allowed to export this health passport" unless Pundit.policy!(user, client).show?

        @passport = client.health_passport
      rescue ActiveRecord::RecordNotFound
        raise Pundit::NotAuthorizedError, "not allowed to export this health passport"
      end

      def filename
        slug = client.slug.presence || client.id
        "client-health-passport-#{slug}-#{Time.current.strftime('%Y%m%d-%H%M%S')}.pdf"
      end

      def render_header(pdf)
        pdf.draw_title_banner
        pdf.label_value("Client", client.name)
        pdf.move_down 1
        pdf.label_value("Reviewed On", passport&.reviewed_on.present? ? Formatters.date(passport.reviewed_on) : blank)
      end

      def render_health_facts(pdf)
        pdf.section("Health and Communication")
        pdf.label_value("Primary Language", present(client.preferred_language))
        pdf.move_down 1
        pdf.label_value("Communication", present(client.communication_notes))
        pdf.move_down 1
        pdf.label_value("Allergies", allergy_summary)
        pdf.move_down 1
        pdf.label_value("Diagnoses", present(client.diagnoses.select(&:active?).map(&:name).join(", ")))
        pdf.move_down 1
        pdf.label_value("Doctors", present(client.doctors.map(&:name).join(", ")))
        pdf.move_down 1
        pdf.label_value("Signs of Pain or Distress", present(passport&.distress_signs))
      end

      def render_matching_tags(pdf)
        pdf.section("Home and Attendant Needs")
        tags = client.matching_tags.sort_by { |tag| [tag.position, tag.name] }
        pdf.paragraph(tags.any? ? tags.map(&:name).join(", ") : blank)
      end

      def render_activities(pdf, heading, activities)
        pdf.section(heading)
        entries = Array(passport&.adl_entries).index_by(&:activity)
        rows = activities.filter_map { |activity|
          entry = entries[activity]
          next if entry.blank?

          [
            activity.humanize,
            present(ASSISTANCE_LABELS[entry.assistance_level]),
            present(entry.equipment),
            present(entry.notes),
          ]
        }
        return pdf.paragraph(blank) if rows.empty?

        pdf.table(["Activity", "Assistance", "Equipment", "Notes"], rows)
      end

      def render_support_notes(pdf)
        pdf.section("Support Notes")
        pdf.label_value("Additional ADL Notes", present(passport&.adls))
        pdf.move_down 1
        pdf.label_value("Adaptive Supports", present(passport&.adaptive_supports))
        pdf.move_down 1
        pdf.label_value("Behavior Supports", present(passport&.behavior_supports))
        pdf.move_down 1
        pdf.label_value("Routines", present(passport&.routines))
        pdf.move_down 1
        pdf.label_value("Risk Flags", present(passport&.risk_flags))
      end

      def allergy_summary
        names = client.allergies.select(&:active?).map(&:name)
        names.presence&.join(", ") || "No known allergies"
      end
    end
  end
end
