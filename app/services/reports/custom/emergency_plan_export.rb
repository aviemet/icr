module Reports
  module Custom
    class EmergencyPlanExport < Base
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

      private

      attr_reader :client, :plan

      def authorize!
        client_id = params.fetch("client_id")
        @client = Pundit.policy_scope!(user, Client)
          .includes(
            :allergies,
            :prescriptions,
            :regional_center,
            :current_manager,
            person: { contact: [:addresses, :phones] },
            emergency_plan: [
              :responses,
              :physician,
              { agency_contact_employee: { person: { contact: :phones } } },
              { emergency_contact_1: { person: { contact: [:phones, :addresses] } } },
              { emergency_contact_2: { person: { contact: [:phones, :addresses] } } },
              { evacuation_contact_1: { person: { contact: [:phones, :addresses] } } },
              { evacuation_contact_2: { person: { contact: [:phones, :addresses] } } },
            ],
            current_manager: { person: { contact: :phones } },
            regional_center: { contact: :phones },
          )
          .find(client_id)
        raise Pundit::NotAuthorizedError, "not allowed to export this emergency plan" unless Pundit.policy!(user, client).show?

        @plan = client.emergency_plan
      rescue ActiveRecord::RecordNotFound
        raise Pundit::NotAuthorizedError, "not allowed to export this emergency plan"
      end

      def yes_no(value)
        return blank if value.nil?

        value ? "Yes" : "No"
      end

      def month_name(month)
        return blank if month.blank?

        Date::MONTHNAMES[month.to_i]
      end

      def month_names(months)
        names = Array(months).filter_map { |month| Date::MONTHNAMES[month.to_i] }
        names.presence&.join(", ") || blank
      end

      def support_contact_line(contact)
        return blank if contact.blank?

        person = contact.person
        contact_record = person&.contact
        phone = contact_record&.resolved_primary_phone&.number
        address = format_address(contact_record&.resolved_primary_address)
        [
          person&.name,
          contact.relationship.to_s.humanize,
          phone,
          address,
        ].compact_blank.join(" / ")
      end

      def agency_contact
        plan&.agency_contact_employee || client.current_manager
      end

      def agency_contact_line
        employee = agency_contact
        return blank if employee.blank?

        phone = employee.person&.contact&.resolved_primary_phone&.number
        [employee.name, phone].compact_blank.join(" / ")
      end

      def physician_name
        plan&.physician&.name
      end

      def takes_medications?
        client.prescriptions.any? { |prescription|
          prescription.starts_at.present? &&
            prescription.starts_at <= Date.current &&
            (prescription.ends_at.nil? || prescription.ends_at >= Date.current)
        }
      end

      def allergy_summary
        names = client.allergies.select(&:active?).map(&:name)
        names.presence&.join(", ") || "No known allergies"
      end

      def home_address
        format_address(client.person&.contact&.resolved_primary_address)
      end

      def format_address(address)
        return if address.blank?

        [
          [address.address, address.address_2.presence].compact_blank.join(", "),
          [address.city, address.region, address.postal].compact_blank.join(", "),
        ].compact_blank.join(", ")
      end

      def company_office_phone
        return unless plan&.include_office_emergency_number != false

        Company.instance.contact&.resolved_primary_phone&.number
      end

      def regional_center_office_phone
        client.regional_center&.contact&.resolved_primary_phone&.number
      end

      def ordered_responses
        Array(plan&.responses).sort_by { |response| [response.position, response.created_at] }
      end
    end
  end
end
