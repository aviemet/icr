# frozen_string_literal: true

module Reports
  module Resources
    class ClientEmergencyContacts < ClientsBase
      def self.key
        "client_emergency_contacts"
      end

      def self.filters
        {
          "emergency_only" => { label: "Only emergency contacts", type: :boolean, default: true },
          "client_id" => { label: "Client", type: :client },
        }
      end

      def self.columns
        {
          "client_name" => { label: "Client", extractor: ->(contact) { contact.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(contact) { contact.client.number } },
          "priority" => { label: "Priority", type: :number, extractor: ->(contact) { contact.priority } },
          "contact_name" => { label: "Contact", extractor: ->(contact) { contact.name } },
          "relationship" => { label: "Relationship", extractor: ->(contact) { contact.relationship.to_s.titleize } },
          "emergency" => { label: "Emergency Contact", type: :boolean, extractor: ->(contact) { contact.is_emergency } },
          "phone" => { label: "Phone", extractor: ->(contact) { contact_phone(contact.contact) } },
          "email" => { label: "Email", extractor: ->(contact) { contact_email(contact.contact) } },
        }
      end

      def self.policy_scope(user)
        Client::SupportContact.where(client_id: active_clients(user).select(:id))
          .includes(client: :person, person: { contact: [:phones, :emails] })
      end

      def self.apply_filters(relation, filters)
        relation = relation.where(is_emergency: true) if filters.fetch("emergency_only")
        relation = relation.where(client_id: filters["client_id"]) if filters["client_id"]
        relation.to_a.sort_by { |contact| [contact.client.name.to_s.downcase, contact.priority] }
      end
    end
  end
end
