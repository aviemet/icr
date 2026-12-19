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
require "rails_helper"

RSpec.describe Employee::JobTitle do
  describe "Validations" do
    it "is valid with valid attributes" do
      expect(build(:job_title)).to be_valid
    end

    it "is invalid with missing attributes" do
      %i(name).each do |attr|
        expect(build(:job_title, attr => nil)).not_to be_valid
      end
    end

    it "rejects assignment when ends_at is before starts_at" do
      job_title = create(:job_title)
      assignment = build(
        :employees_job_title,
        {
          job_title: job_title,
          starts_at: 1.day.from_now,
          ends_at: Time.current,
        },
      )
      expect(assignment).not_to be_valid
      expect(assignment.errors[:ends_at]).to be_present
    end

    it "allows assignment when ends_at is blank" do
      job_title = create(:job_title)
      assignment = build(:employees_job_title, job_title: job_title, ends_at: nil)
      expect(assignment).to be_valid
    end
  end

  describe "Associations" do
    it{ is_expected.to have_many(:employees).through(:employees_job_titles) }
    it{ is_expected.to have_many(:active_employees).through(:active_employees_job_titles) }

    it "only returns active job title assignments" do
      job_title = create(:job_title)
      today = Date.current

      # Current/Active assignment
      create(:employees_job_title,
        job_title: job_title,
        starts_at: today - 1.day,
        ends_at: nil,)

      # Future assignment (shouldn't be included)
      create(:employees_job_title,
        job_title: job_title,
        starts_at: today + 1.day,
        ends_at: nil,)

      # Past assignment (shouldn't be included)
      create(:employees_job_title,
        job_title: job_title,
        starts_at: today - 2.days,
        ends_at: today - 1.day,)

      # Current assignment with future end date
      create(:employees_job_title,
        job_title: job_title,
        starts_at: today - 1.day,
        ends_at: today + 1.day,)

      expect(job_title.active_employees_job_titles.count).to eq(2)

      job_title.active_employees_job_titles.each do |assignment|
        expect(assignment.starts_at).to be <= today
        expect(assignment.ends_at).to be_nil.or be >= today
      end
    end
  end

end
