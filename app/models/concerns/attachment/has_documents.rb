module Attachment::HasDocuments
  extend ActiveSupport::Concern

  included do
    has_many :documents, as: :documentable, dependent: :destroy

    def document_count
      documents.size
    end
  end
end
