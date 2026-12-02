# frozen_string_literal: true

class People::Invite
  ACCOUNT_TYPES = %w[administrator employee].freeze

  class InviteFailed < StandardError; end

  Result = Struct.new(:person, :user, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end
  end

  def self.call(**)
    new(**).call
  end

  def initialize(invited_by:, email:, account_type: nil, person: nil, first_name: nil, last_name: nil, middle_name: nil, nick_name: nil)
    @invited_by = invited_by
    @email = email.to_s.strip.downcase
    @account_type = account_type.to_s.presence
    @person = person
    @greenfield = person.nil?
    @first_name = first_name
    @last_name = last_name
    @middle_name = middle_name
    @nick_name = nick_name
  end

  def call
    problem = validation_problem
    return failure([problem]) if problem

    ActiveRecord::Base.transaction do
      linked_person = ensure_person!
      invited_user = invite_user!
      raise InviteFailed, invited_user.errors.full_messages.to_sentence if invited_user.errors.any?

      linked_person.update!(user: invited_user)
      linked_person.contact.ensure_email!(email)
      apply_account_type!(linked_person, invited_user)
      Result.new(person: linked_person, user: invited_user, errors: [])
    end
  rescue InviteFailed => e
    failure([e.message])
  rescue ActiveRecord::RecordInvalid => e
    failure(e.record.errors.full_messages)
  end

  private

  attr_reader :invited_by, :email, :account_type, :person, :greenfield, :first_name, :last_name, :middle_name, :nick_name

  def validation_problem
    return "Email is required" if email.blank?
    return "Person already has a login" if person&.user.present? && !person.user.invitation_pending?
    return "Email already linked to another person" if email_linked_to_other_person?
    return "First name is required" if greenfield && first_name.blank?
    return "Last name is required" if greenfield && last_name.blank?
    return "Account type is required" if !greenfield && needs_account_type?(person) && account_type.blank?
    return "Account type is invalid" if !greenfield && needs_account_type?(person) && ACCOUNT_TYPES.exclude?(account_type)

    nil
  end

  def email_linked_to_other_person?
    owner = User.find_by(email: email)
    owner.present? && owner.person != person
  end

  def ensure_person!
    return person if person.present?

    Person.create!(
      first_name: first_name,
      last_name: last_name,
      middle_name: middle_name.presence,
      nick_name: nick_name.presence,
    )
  end

  def invite_user!
    User.invite!({ email: email }, invited_by)
  end

  def apply_account_type!(linked_person, invited_user)
    case resolved_account_type(linked_person)
    when "administrator"
      invited_user.add_role(:admin) unless invited_user.has_role?(:admin)
    when "employee"
      linked_person.create_employee!(status: :applicant) if linked_person.employee.blank?
    end
  end

  def resolved_account_type(linked_person)
    return "administrator" if greenfield
    return account_type if needs_account_type?(linked_person)

    nil
  end

  def needs_account_type?(candidate_person)
    candidate_person.employee.blank? && candidate_person.client.blank? && candidate_person.doctor.blank?
  end

  def failure(messages)
    Result.new(person: person, user: nil, errors: Array(messages))
  end
end
