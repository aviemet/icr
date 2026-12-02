module Icr
  module EncryptionKeys
    ENV_FILES = %w[.env .env.local].freeze

    def self.apply!
      ActiveSupport.on_load(:active_record_encryption) do
        Icr::EncryptionKeys.install!
      end
    end

    def self.install!
      load_local_env
      assign_ephemeral_test_keys

      primary = fetch("ACTIVE_RECORD_ENCRYPTION_PRIMARY_KEY", :active_record_encryption, :primary_key)
      deterministic = fetch("ACTIVE_RECORD_ENCRYPTION_DETERMINISTIC_KEY", :active_record_encryption, :deterministic_key)
      salt = fetch("ACTIVE_RECORD_ENCRYPTION_KEY_DERIVATION_SALT", :active_record_encryption, :key_derivation_salt)
      lockbox_key = fetch("LOCKBOX_MASTER_KEY", :lockbox, :master_key)
      require_keys!(primary:, deterministic:, salt:, lockbox_key:)

      ActiveRecord::Encryption.configure(
        primary_key: primary,
        deterministic_key: deterministic,
        key_derivation_salt: salt,
        support_unencrypted_data: false,
        extend_queries: true,
      )

      previous = previous_scheme
      ActiveRecord::Encryption.config.previous = [previous] if previous

      unless ActiveRecord::Relation.ancestors.include?(ActiveRecord::Encryption::ExtendedDeterministicQueries::RelationQueries)
        ActiveRecord::Encryption::ExtendedDeterministicQueries.install_support
        ActiveRecord::Encryption::ExtendedDeterministicUniquenessValidator.install_support
      end

      Lockbox.master_key = lockbox_key
    end

    def self.lockbox_previous_key
      ENV["LOCKBOX_PREVIOUS_MASTER_KEY"].presence || credential(:lockbox, :previous_master_key)
    end

    def self.previous_scheme
      primary = ENV["ACTIVE_RECORD_ENCRYPTION_PREVIOUS_PRIMARY_KEY"].presence || credential(:active_record_encryption, :previous, :primary_key)
      deterministic = ENV["ACTIVE_RECORD_ENCRYPTION_PREVIOUS_DETERMINISTIC_KEY"].presence || credential(:active_record_encryption, :previous, :deterministic_key)
      salt = ENV["ACTIVE_RECORD_ENCRYPTION_PREVIOUS_KEY_DERIVATION_SALT"].presence || credential(:active_record_encryption, :previous, :key_derivation_salt)
      return if primary.blank? || deterministic.blank? || salt.blank?

      {
        primary_key: primary,
        deterministic_key: deterministic,
        key_derivation_salt: salt,
      }
    end

    def self.load_local_env
      return if Rails.env.production?

      ENV_FILES.each { |name| load_env_file(name) }
      load_env_file(".env.#{Rails.env}")
      load_env_file(".env.#{Rails.env}.local")
    end

    def self.load_env_file(name)
      path = Rails.root.join(name)
      return unless path.file?

      path.each_line do |line|
        line = line.strip
        next if line.empty? || line.start_with?("#")

        key, value = line.split("=", 2)
        next if key.blank? || value.nil? || ENV.key?(key.strip)

        ENV[key.strip] = unquote(value.strip)
      end
    end

    def self.unquote(value)
      if (value.start_with?('"') && value.end_with?('"')) || (value.start_with?("'") && value.end_with?("'"))
        value[1..-2]
      else
        value
      end
    end

    def self.assign_ephemeral_test_keys
      return unless Rails.env.test?

      ENV["ACTIVE_RECORD_ENCRYPTION_PRIMARY_KEY"] ||= SecureRandom.base64(32)
      ENV["ACTIVE_RECORD_ENCRYPTION_DETERMINISTIC_KEY"] ||= SecureRandom.base64(32)
      ENV["ACTIVE_RECORD_ENCRYPTION_KEY_DERIVATION_SALT"] ||= SecureRandom.base64(32)
      ENV["LOCKBOX_MASTER_KEY"] ||= SecureRandom.hex(32)
    end

    def self.fetch(env_key, *)
      ENV[env_key].presence || credential(*)
    end

    def self.require_keys!(primary:, deterministic:, salt:, lockbox_key:)
      missing = []
      missing << "ACTIVE_RECORD_ENCRYPTION_PRIMARY_KEY" if primary.blank?
      missing << "ACTIVE_RECORD_ENCRYPTION_DETERMINISTIC_KEY" if deterministic.blank?
      missing << "ACTIVE_RECORD_ENCRYPTION_KEY_DERIVATION_SALT" if salt.blank?
      missing << "LOCKBOX_MASTER_KEY" if lockbox_key.blank?
      return if missing.empty?

      raise KeyError, "Missing encryption keys: #{missing.join(', ')}. Set them in the environment or in Rails credentials (active_record_encryption and lockbox.master_key). Development reads .env.development. Generate values with `bin/rails db:encryption:init` and `Lockbox.generate_key`."
    end

    def self.credential(*path)
      path.reduce(Rails.application.credentials) { |node, key|
        break if node.nil?

        node[key]
      }
    rescue StandardError
      nil
    end
  end
end

Icr::EncryptionKeys.apply!
