# frozen_string_literal: true

class People::CreateWithLogin
  def self.call(**, &)
    new(**).call(&)
  end

  def initialize(record:, login_email:, invited_by:)
    @record = record
    @login_email = login_email
    @invited_by = invited_by
  end

  def call(&block)
    created = ActiveRecord::Base.transaction do
      next false unless record.save

      block&.call

      invite_result = People::Invite.call(person: record.person, email: login_email, invited_by: invited_by)
      next true if invite_result.success?

      record.errors.add(:login_email, invite_result.errors.to_sentence)
      raise ActiveRecord::Rollback
    end

    created == true
  end

  private

  attr_reader :record, :login_email, :invited_by
end
