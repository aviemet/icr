require "openssl"
require "base64"
require "rexml/document"
require "securerandom"

module IncidentReports
  class OfficeCrypto
    class Error < StandardError; end

    BLOCK_VERIFIER_INPUT = ["FEA7D2763B4B9E79"].pack("H*")
    BLOCK_VERIFIER_HASH = ["D7AA0F6D3061344E"].pack("H*")
    BLOCK_KEY_VALUE = ["146E0BE7ABACD0D6"].pack("H*")
    BLOCK_HMAC_KEY = ["5FB2AD010CB9E1F6"].pack("H*")
    BLOCK_HMAC_VALUE = ["A0677F02B22C8433"].pack("H*")
    SPIN_COUNT = 100_000

    def self.decrypt(bytes, password)
      new.decrypt(bytes, password)
    end

    def self.encrypt(plain, password, skeleton:)
      new.encrypt(plain, password, skeleton: skeleton)
    end

    def self.encrypted?(bytes)
      bytes.b.start_with?(CompoundFile::SIGNATURE)
    end

    def decrypt(bytes, password)
      parsed = CompoundFile.read(bytes)
      info = parsed[:streams].fetch("EncryptionInfo")
      package = parsed[:streams].fetch("EncryptedPackage")
      xml = info.byteslice(8, info.bytesize - 8)
      document = REXML::Document.new(xml)

      key_data = document.elements["encryption/keyData"]
      encrypted_key = document.elements["encryption/keyEncryptors/keyEncryptor/p:encryptedKey"] ||
        document.elements.to_a("//p:encryptedKey").first
      raise Error, "missing encryption key" if encrypted_key.nil?

      salt = Base64.decode64(encrypted_key.attributes["saltValue"])
      spin = encrypted_key.attributes["spinCount"].to_i
      verifier = aes_decrypt(derive(password, salt, spin, BLOCK_VERIFIER_INPUT), salt, Base64.decode64(encrypted_key.attributes["encryptedVerifierHashInput"]))
      verifier_hash = aes_decrypt(derive(password, salt, spin, BLOCK_VERIFIER_HASH), salt, Base64.decode64(encrypted_key.attributes["encryptedVerifierHashValue"]))
      raise Error, "invalid password" unless OpenSSL::Digest::SHA512.digest(verifier.byteslice(0, 16)) == verifier_hash.byteslice(0, 64) ||
        OpenSSL::Digest::SHA512.digest(verifier) == verifier_hash.byteslice(0, 64)

      secret = aes_decrypt(derive(password, salt, spin, BLOCK_KEY_VALUE), salt, Base64.decode64(encrypted_key.attributes["encryptedKeyValue"]))
      package_key = secret.byteslice(0, 32)
      package_salt = Base64.decode64(key_data.attributes["saltValue"])
      plain_size = package.byteslice(0, 8).unpack1("Q<")
      cipher = package.byteslice(8, package.bytesize - 8).to_s
      plain = "".b
      cipher.bytesize.times.each_slice(4096).with_index do |slice, index|
        block = cipher.byteslice(slice.first, slice.length).to_s
        block += "\0" while (block.bytesize % 16).positive?
        iv = OpenSSL::Digest::SHA512.digest(package_salt + [index].pack("V")).byteslice(0, 16)
        plain << aes_decrypt(package_key, iv, block)
      end
      plain.byteslice(0, plain_size).to_s
    end

    def encrypt(plain, password, skeleton:)
      parsed = CompoundFile.read(skeleton)
      package_key = SecureRandom.random_bytes(32)
      package_salt = SecureRandom.random_bytes(16)
      password_salt = SecureRandom.random_bytes(16)
      encrypted_package = encrypt_package(plain.b, package_key, package_salt)

      verifier = SecureRandom.random_bytes(16)
      encrypted_verifier = aes_encrypt(derive(password, password_salt, SPIN_COUNT, BLOCK_VERIFIER_INPUT), password_salt, verifier)
      encrypted_verifier_hash = aes_encrypt(derive(password, password_salt, SPIN_COUNT, BLOCK_VERIFIER_HASH), password_salt, OpenSSL::Digest::SHA512.digest(verifier))
      encrypted_key_value = aes_encrypt(derive(password, password_salt, SPIN_COUNT, BLOCK_KEY_VALUE), password_salt, package_key)

      hmac_key = SecureRandom.random_bytes(64)
      hmac_value = OpenSSL::HMAC.digest("SHA512", hmac_key, encrypted_package)
      hmac_key_iv = OpenSSL::Digest::SHA512.digest(package_salt + BLOCK_HMAC_KEY).byteslice(0, 16)
      hmac_value_iv = OpenSSL::Digest::SHA512.digest(package_salt + BLOCK_HMAC_VALUE).byteslice(0, 16)
      encrypted_hmac_key = aes_encrypt(package_key, hmac_key_iv, pad_block(hmac_key))
      encrypted_hmac_value = aes_encrypt(package_key, hmac_value_iv, pad_block(hmac_value))

      xml = <<~XML.chomp
        <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <encryption xmlns="http://schemas.microsoft.com/office/2006/encryption" xmlns:p="http://schemas.microsoft.com/office/2006/keyEncryptor/password" xmlns:c="http://schemas.microsoft.com/office/2006/keyEncryptor/certificate"><keyData saltSize="16" blockSize="16" keyBits="256" hashSize="64" cipherAlgorithm="AES" cipherChaining="ChainingModeCBC" hashAlgorithm="SHA512" saltValue="#{Base64.strict_encode64(package_salt)}"/><dataIntegrity encryptedHmacKey="#{Base64.strict_encode64(encrypted_hmac_key)}" encryptedHmacValue="#{Base64.strict_encode64(encrypted_hmac_value)}"/><keyEncryptors><keyEncryptor uri="http://schemas.microsoft.com/office/2006/keyEncryptor/password"><p:encryptedKey spinCount="#{SPIN_COUNT}" saltSize="16" blockSize="16" keyBits="256" hashSize="64" cipherAlgorithm="AES" cipherChaining="ChainingModeCBC" hashAlgorithm="SHA512" saltValue="#{Base64.strict_encode64(password_salt)}" encryptedVerifierHashInput="#{Base64.strict_encode64(encrypted_verifier)}" encryptedVerifierHashValue="#{Base64.strict_encode64(encrypted_verifier_hash)}" encryptedKeyValue="#{Base64.strict_encode64(encrypted_key_value)}"/></keyEncryptor></keyEncryptors></encryption>
      XML

      info = [4, 4, 0x40].pack("vvV") + xml
      streams = parsed[:streams].merge(
        "EncryptionInfo" => info,
        "EncryptedPackage" => encrypted_package,
      )
      CompoundFile.write(parsed[:entries], streams)
    end

    private

    def derive(password, salt, spin, block_key)
      digest = OpenSSL::Digest::SHA512.digest(salt.b + password.encode("UTF-16LE").b)
      spin.times do |index|
        digest = OpenSSL::Digest::SHA512.digest([index].pack("V") + digest)
      end
      OpenSSL::Digest::SHA512.digest(digest + block_key).byteslice(0, 32)
    end

    def aes_decrypt(key, init_vector, blob)
      cipher = OpenSSL::Cipher.new("aes-256-cbc")
      cipher.decrypt
      cipher.padding = 0
      cipher.key = key
      cipher.iv = init_vector
      cipher.update(blob) + cipher.final
    end

    def aes_encrypt(key, init_vector, blob)
      cipher = OpenSSL::Cipher.new("aes-256-cbc")
      cipher.encrypt
      cipher.padding = 0
      cipher.key = key
      cipher.iv = init_vector
      cipher.update(blob) + cipher.final
    end

    def pad_block(bytes)
      padded = bytes.dup
      padded += "\0" while (padded.bytesize % 16).positive?
      padded
    end

    def encrypt_package(plain, package_key, package_salt)
      output = [plain.bytesize].pack("Q<")
      plain.bytesize.times.each_slice(4096).with_index do |slice, index|
        block = plain.byteslice(slice.first, slice.length).to_s
        block += "\0" while (block.bytesize % 16).positive?
        iv = OpenSSL::Digest::SHA512.digest(package_salt + [index].pack("V")).byteslice(0, 16)
        output << aes_encrypt(package_key, iv, block)
      end
      output
    end
  end
end
