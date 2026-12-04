# frozen_string_literal: true

module Reports
  module Resources
    class Base
      extend Reports::Reportable

      COLUMN_TYPES = %w[string date datetime number hours currency boolean].freeze

      def self.key
        raise NotImplementedError
      end

      def self.columns
        raise NotImplementedError
      end

      def self.tabular?
        true
      end

      def self.column_keys
        columns.keys.map(&:to_s)
      end

      def self.column_label(key)
        columns.fetch(key.to_s).fetch(:label)
      end

      def self.column_type(key)
        columns.fetch(key.to_s).fetch(:type, :string).to_s
      end

      def self.column_total?(key)
        columns.fetch(key.to_s)[:total] == true
      end

      def self.extract_column(record, key)
        columns.fetch(key.to_s).fetch(:extractor).call(record)
      end

      def self.policy_scope(user)
        raise NotImplementedError
      end

      def self.apply_filters(relation, _filters)
        relation
      end

      def self.records(user, filters)
        apply_filters(policy_scope(user), filters).to_a
      end

      def self.headers(column_keys)
        column_keys.map { |key| column_label(key) }
      end

      def self.row_values(record, column_keys)
        column_keys.map { |key| extract_column(record, key) }
      end

      def self.primary_contact_entry(contact, association_name)
        return if contact.nil?

        entries = contact.public_send(association_name)
        primary_id = contact.public_send("primary_#{association_name.to_s.singularize}_id")
        entries.find { |entry| entry.id == primary_id } || entries.first
      end

      def self.contact_phone(contact)
        primary_contact_entry(contact, :phones)&.number
      end

      def self.contact_email(contact)
        primary_contact_entry(contact, :emails)&.email
      end

      def self.contact_address(contact)
        address = primary_contact_entry(contact, :addresses)
        return if address.nil?

        [address.address, address.address_2, address.city, address.region, address.postal].compact_blank.join(", ")
      end

      def self.local_date(time)
        time&.in_time_zone&.to_date
      end
    end
  end
end
