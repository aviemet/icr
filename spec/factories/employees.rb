# == Schema Information
#
# Table name: employees
#
#  id                            :uuid             not null, primary key
#  active_at                     :date
#  application_source            :string
#  color                         :string
#  communication_notes           :text
#  desired_compensation_cents    :integer
#  desired_compensation_currency :string           default("USD"), not null
#  desired_compensation_period   :integer
#  eligible_for_hire             :boolean          default(TRUE), not null
#  hiring_notes                  :text
#  inactive_at                   :datetime
#  ineligibility_reason          :text
#  number                        :string
#  overtime_policy               :string           default("standard"), not null
#  preferred_language            :string
#  slug                          :string           not null
#  status                        :integer
#  termination_reason            :text
#  created_at                    :datetime         not null
#  updated_at                    :datetime         not null
#  desired_job_title_id          :uuid
#  person_id                     :uuid             not null
#
# Indexes
#
#  index_employees_on_desired_job_title_id  (desired_job_title_id)
#  index_employees_on_person_id             (person_id)
#  index_employees_on_slug                  (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (desired_job_title_id => job_titles.id)
#  fk_rails_...  (person_id => people.id)
#
FactoryBot.define do
  factory :employee do
    active_at { Faker::Date.backward(days: 30) }
    number { Faker::Alphanumeric.alpha(number: 8).upcase }
    status { :applicant }
    eligible_for_hire { true }

    person factory: %i[person_with_contacts]

    transient do
      employment_job_title { nil }
    end

    trait :offered do
      after(:create) do |employee|
        create(:employee_offer, :extended, employee: employee)
      end
    end

    trait :employed do
      after(:create) do |employee, evaluator|
        start_on = employee.active_at.presence || 30.days.ago.to_date
        offer = create(
          :employee_offer,
          :extended,
          employee: employee,
          job_title: evaluator.employment_job_title || create(:job_title),
          proposed_start_on: start_on,
          employee_number: employee.number,
        )
        Employee::Offers::Accept.call(offer: offer)
      end
    end

    trait :declined do
      after(:create) do |employee|
        Employee::ApplicationOutcomes::Record.call(
          employee: employee,
          kind: :declined,
          reason: "Factory decline",
          eligible_for_hire: false,
        )
      end
    end

    trait :terminated do
      transient do
        termination_date { Time.zone.now }
      end

      after(:create) do |employee, evaluator|
        start_on = employee.active_at.presence || 30.days.ago.to_date
        offer = create(
          :employee_offer,
          :extended,
          employee: employee,
          job_title: evaluator.employment_job_title || create(:job_title),
          proposed_start_on: start_on,
          employee_number: employee.number,
        )
        Employee::Offers::Accept.call(offer: offer)
        employee.assign_attributes(
          termination_reason: "Factory termination",
          inactive_at: evaluator.termination_date,
        )
        employee.terminate! if employee.may_terminate?
      end
    end

    trait :withdrawn do
      after(:create) do |employee|
        Employee::ApplicationOutcomes::Record.call(
          employee: employee,
          kind: :withdrawn,
          reason: "Factory withdrawal",
          eligible_for_hire: false,
        )
      end
    end

    trait :ineligible do
      eligible_for_hire { false }
      ineligibility_reason { "Marked ineligible by factory trait." }
    end
  end
end
