require "rails_helper"

# == Schema Information
#
# Table name: compliance_form_answers
#
#  id                 :uuid             not null, primary key
#  check_value        :integer
#  date_value         :date
#  text_value         :text
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  form_item_id       :uuid             not null
#  form_submission_id :uuid             not null
#
# Indexes
#
#  index_compliance_form_answers_on_form_item_id         (form_item_id)
#  index_compliance_form_answers_on_form_submission_id   (form_submission_id)
#  index_compliance_form_answers_on_submission_and_item  (form_submission_id,form_item_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (form_item_id => compliance_form_items.id)
#  fk_rails_...  (form_submission_id => compliance_form_submissions.id)
#
RSpec.describe Compliance::FormAnswer, type: :model do
  let(:template) { create(:compliance_form_template) }
  let(:section) { create(:compliance_form_section, form_template: template) }

  def item_of(kind, required: true)
    create(:compliance_form_item, form_section: section, kind: kind, required: required)
  end

  def answer_for(item, submission:, **values)
    described_class.new(form_submission: submission, form_item: item, **values)
  end

  context "when the submission is a draft" do
    let(:submission) { create(:compliance_form_submission, form_template: template) }

    it "accepts a blank answer to a required item" do
      expect(answer_for(item_of(:boolean_check), submission: submission)).to be_valid
    end
  end

  [:submitted, :closed].each do |status|
    context "when the submission is #{status}" do
      let(:submission) { create(:compliance_form_submission, form_template: template, status: status, inspected_on: Date.current) }

      {
        boolean_check: [:check_value, :pass],
        gate: [:check_value, :fail],
        text: [:text_value, "Looks good"],
        date: [:date_value, Date.new(2026, 1, 1)],
      }.each do |kind, (attribute, value)|
        it "requires a #{attribute} for a required #{kind} item" do
          item = item_of(kind)

          blank = answer_for(item, submission: submission)
          expect(blank).not_to be_valid
          expect(blank.errors[attribute]).to be_present

          expect(answer_for(item, submission: submission, attribute => value)).to be_valid
        end
      end

      it "allows a blank answer to an optional item" do
        expect(answer_for(item_of(:text, required: false), submission: submission)).to be_valid
      end
    end
  end

  it "rejects an item that belongs to a different template" do
    submission = create(:compliance_form_submission, form_template: template)
    foreign_item = create(:compliance_form_item)

    answer = answer_for(foreign_item, submission: submission, check_value: :pass)

    expect(answer).not_to be_valid
    expect(answer.errors[:form_item_id]).to be_present
  end
end
