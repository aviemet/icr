# == Schema Information
#
# Table name: job_titles
#
#  id            :uuid             not null, primary key
#  description   :text
#  name          :string           not null
#  position      :integer          default(0), not null
#  slug          :string           not null
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  department_id :uuid
#
# Indexes
#
#  index_job_titles_on_department_id  (department_id)
#  index_job_titles_on_position       (position)
#  index_job_titles_on_slug           (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (department_id => departments.id)
#
FactoryBot.define do
  factory :job_title, class: "Employee::JobTitle" do
    name { Faker::Job.title }
    description { Faker::Job.field }
    department factory: %i[department]
  end
end
