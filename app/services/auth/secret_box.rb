# frozen_string_literal: true

module Auth
  class SecretBox
    def self.encrypt(plaintext)
      encryptor.encrypt_and_sign(plaintext.to_s)
    end

    def self.decrypt(ciphertext)
      encryptor.decrypt_and_verify(ciphertext.to_s)
    end

    def self.encryptor
      key = Rails.application.secret_key_base.to_s
      raise "secret_key_base missing" if key.blank?

      ActiveSupport::MessageEncryptor.new(key.byteslice(0, 32))
    end
    private_class_method :encryptor
  end
end
