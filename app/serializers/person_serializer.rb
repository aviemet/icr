# == Schema Information
#
# Table name: people
#
#  id              :uuid             not null, primary key
#  characteristics :jsonb
#  dob             :date
#  first_name      :string
#  last_name       :string
#  middle_name     :string
#  nick_name       :string
#  slug            :string           not null
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  user_id         :uuid
#
# Indexes
#
#  index_people_on_slug     (slug) UNIQUE
#  index_people_on_user_id  (user_id)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class PersonSerializer < ApplicationSerializer
  identifier :slug

  attributes(
    :first_name,
    :middle_name,
    :last_name,
    :nick_name,
    :dob,
    :user_id,
    agency_role: { type: :string, optional: false },
    name: { type: :string },
  )

  type :boolean, optional: false
  def login_enabled # rubocop:disable Naming/PredicateMethod
    person.login_enabled?
  end

  type :boolean, optional: false
  def invitation_pending # rubocop:disable Naming/PredicateMethod
    person.invitation_pending?
  end
end
