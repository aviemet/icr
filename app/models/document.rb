# == Schema Information
#
# Table name: documents
#
#  id                :uuid             not null, primary key
#  documentable_type :string           not null
#  title             :string           not null
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  category_id       :uuid             not null
#  documentable_id   :uuid             not null
#
# Indexes
#
#  index_documents_on_category_id   (category_id)
#  index_documents_on_documentable  (documentable_type,documentable_id)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#
class Document < ApplicationRecord
  include Categorizable

  belongs_to :documentable, polymorphic: true

  has_many :document_versions,
    -> { order(:version_number) },
    dependent: :destroy,
    inverse_of: :document

  validates :title, presence: true

  scope :includes_associated, -> {
    includes(:category, document_versions: { file_attachment: :blob })
  }

  def current_version
    document_versions.last
  end
end
