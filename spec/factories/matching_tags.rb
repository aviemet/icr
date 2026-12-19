# == Schema Information
#
# Table name: matching_tags
#
#  id          :uuid             not null, primary key
#  active      :boolean          default(TRUE), not null
#  description :text
#  name        :string           not null
#  position    :integer          default(0), not null
#  slug        :string           not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#
# Indexes
#
#  index_matching_tags_on_active  (active)
#  index_matching_tags_on_name    (name) UNIQUE
#  index_matching_tags_on_slug    (slug) UNIQUE
#
FactoryBot.define do
  factory :matching_tag do
    sequence(:name) { |number| "Matching Tag #{number}" }
    position { 0 }
    active { true }

    trait :archived do
      active { false }
    end
  end

  factory :client_matching_tagging, class: "Client::MatchingTagging" do
    client
    matching_tag
  end

  factory :employee_matching_tagging, class: "Employee::MatchingTagging" do
    employee
    matching_tag
  end
end
