module Phi
  class EncryptExistingRows
    MODELS = [
      Client,
      Identification,
      Client::Diagnosis,
      Client::Allergy,
      Client::LifeDetail,
      Client::HospitalVisit,
      IncidentReport,
      Person,
    ].freeze

    def self.call
      with_plaintext_reads do
        each_record(&:encrypt)
      end
    end

    def self.decrypt_all
      with_plaintext_reads do
        each_record(&:decrypt)
      end
    end

    def self.with_plaintext_reads
      previous = ActiveRecord::Encryption.config.support_unencrypted_data
      ActiveRecord::Encryption.config.support_unencrypted_data = true
      ActiveRecord::Base.connection.execute("SET lock_timeout = '3s'")
      yield
    ensure
      ActiveRecord::Encryption.config.support_unencrypted_data = previous
      ActiveRecord::Base.connection.execute("SET lock_timeout = DEFAULT")
    end

    def self.each_record
      MODELS.each do |model|
        model.find_each(batch_size: 100) do |record|
          with_row_lock(record) { yield record }
        end
      end
    end

    def self.with_row_lock(record, &)
      record.with_lock("FOR UPDATE NOWAIT", &)
    rescue ActiveRecord::LockWaitTimeout
      record.with_lock(&)
    rescue ActiveRecord::StatementInvalid => e
      raise unless lock_unavailable?(e)

      record.with_lock(&)
    end

    def self.lock_unavailable?(error)
      cause = error.cause
      cause.is_a?(PG::LockNotAvailable) || cause.is_a?(PG::QueryCanceled) || error.message.match?(/lock/i)
    end
  end
end
