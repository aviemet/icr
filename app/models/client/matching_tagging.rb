# == Schema Information
#
# Table name: client_matching_taggings
#
#  id              :uuid             not null, primary key
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  client_id       :uuid             not null
#  matching_tag_id :uuid             not null
#
# Indexes
#
#  idx_on_client_id_matching_tag_id_9e12e303b9        (client_id,matching_tag_id) UNIQUE
#  index_client_matching_taggings_on_client_id        (client_id)
#  index_client_matching_taggings_on_matching_tag_id  (matching_tag_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id) ON DELETE => cascade
#  fk_rails_...  (matching_tag_id => matching_tags.id)
#
class Client::MatchingTagging < ApplicationRecord
  self.table_name = "client_matching_taggings"

  belongs_to :client, inverse_of: :matching_taggings
  belongs_to :matching_tag, inverse_of: :client_matching_taggings

  validates :matching_tag_id, uniqueness: { scope: :client_id }
end
