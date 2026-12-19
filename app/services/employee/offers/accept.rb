class Employee::Offers::Accept
  def self.call(offer:, login_email: nil, invited_by: nil)
    new(offer:, login_email:, invited_by:).call
  end

  def initialize(offer:, login_email: nil, invited_by: nil)
    @offer = offer
    @employee = offer.employee
    @login_email = login_email
    @invited_by = invited_by
  end

  def call
    raise ArgumentError, "Offer is not open" unless offer.open?

    ActiveRecord::Base.transaction do
      if employee.employed?
        apply_promotion_terms!
      else
        apply_hire_terms!
      end

      offer.update!(status: :accepted)
    end

    offer
  end

  private

  attr_reader :offer, :employee, :login_email, :invited_by

  def apply_hire_terms!
    employee.desired_job_title ||= offer.job_title

    gate = Requirement::EmploymentGate.call(employee)
    unless gate.allowed?
      raise ArgumentError, I18n.t(
        "requirements.gates.employment_blocked",
        names: gate.unmet_names.to_sentence,
      )
    end

    employee.assign_attributes(
      active_at: offer.proposed_start_on.presence || employee.active_at,
      number: offer.employee_number.presence || employee.number,
      inactive_at: nil,
    )

    if employee.applicant? && employee.may_accept_offer?
      employee.accept_offer!
    elsif employee.applicant? && employee.may_begin_employment?
      employee.begin_employment!
    else
      employee.save!
    end

    apply_job_title!(application_type: :new_hire)
    invite_employee_login!
  end

  def invite_employee_login!
    return if employee.person.user.present? || login_email.blank?

    invite_result = People::Invite.call(
      person: employee.person,
      email: login_email,
      invited_by: invited_by,
    )
    return if invite_result.success?

    raise ArgumentError, invite_result.errors.to_sentence
  end

  def apply_promotion_terms!
    apply_job_title!(application_type: :position_change)
  end

  def apply_job_title!(application_type:)
    starts_at = offer.proposed_start_on.beginning_of_day
    employee.assign_job_title(
      offer.job_title,
      starts_at: starts_at,
      application_type: application_type,
    )
  end
end
