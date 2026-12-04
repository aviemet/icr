# frozen_string_literal: true

module Reports
  module Resources
    class ClientRoster < ClientsBase
      def self.key
        "client_roster"
      end

      def self.filters
        {
          "status" => {
            label: "Status",
            type: :select,
            default: "active",
            options: [["active", "Active"], ["inactive", "Inactive"]],
          },
        }
      end

      def self.columns
        {
          "client_number" => { label: "Client Number", extractor: ->(client) { client.number } },
          "client_name" => { label: "Client", extractor: ->(client) { client.name } },
          "dob" => { label: "Date of Birth", type: :date, extractor: ->(client) { client.person.dob } },
          "referral" => { label: "Regional Center", extractor: ->(client) { client.referral_label } },
          "uci_number" => { label: "UCI", extractor: ->(client) { client.uci_number } },
          "medi_cal_number" => { label: "Medi-Cal", extractor: ->(client) { client.medi_cal_number } },
          "ihss_authorized_hours" => {
            label: "IHSS Authorized Hours",
            type: :hours,
            total: true,
            extractor: ->(client) { client.ihss_authorized_hours },
          },
          "preferred_language" => { label: "Language", extractor: ->(client) { client.preferred_language } },
          "current_manager" => { label: "Manager", extractor: ->(client) { client.current_manager&.name } },
          "active_on" => { label: "Active Since", type: :date, extractor: ->(client) { client.active_at } },
          "inactive_on" => { label: "Inactive On", type: :date, extractor: ->(client) { client.inactive_at } },
          "ipp_review_on" => { label: "IPP Review", type: :date, extractor: ->(client) { client.ipp_review_on } },
          "phone" => { label: "Phone", extractor: ->(client) { contact_phone(client.contact) } },
          "address" => { label: "Address", extractor: ->(client) { contact_address(client.contact) } },
        }
      end

      def self.policy_scope(user)
        client_scope(user).includes(:regional_center, current_manager: :person, person: { contact: [:phones, :addresses] })
      end

      def self.apply_filters(relation, filters)
        relation = case filters["status"]
                   when "active" then only_active(relation)
                   when "inactive" then relation.where.not(id: only_active(Client.all).select(:id))
                   else relation
                   end
        relation.to_a.sort_by { |client| client.name.to_s.downcase }
      end
    end
  end
end
