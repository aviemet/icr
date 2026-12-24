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
        client_scope(user).active
      end
    end
  end
end
