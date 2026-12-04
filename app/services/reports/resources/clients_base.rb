# frozen_string_literal: true

module Reports
  module Resources
    class ClientsBase < Base
      def self.category
        "clients"
      end

      def self.phi?
        true
      end

      def self.authorized?(user)
        Pundit.policy!(user, Client).index?
      end

      def self.client_scope(user)
        Pundit.policy_scope!(user, Client)
      end

      def self.active_clients(user)
        only_active(client_scope(user))
      end

      def self.only_active(relation)
        today = Date.current
        relation.where(active_at: ..today).where("clients.inactive_at IS NULL OR clients.inactive_at > ?", today)
      end
    end
  end
end
