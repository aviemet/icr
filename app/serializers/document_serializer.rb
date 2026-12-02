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
class DocumentSerializer < ApplicationSerializer
  include Persisted

  attributes :title, :category_id

  has_one :category, serializer: Categories::OptionsSerializer
  has_many :document_versions, serializer: DocumentVersionSerializer

  type :string, optional: false
  def download_url
    return "" unless @object.persisted?

    Rails.application.routes.url_helpers.document_download_path(@object)
  end
end
