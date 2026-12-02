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
FactoryBot.define do
  factory :document do
    title { "Care plan.pdf" }
    documentable factory: :client
    category do
      Category.find_or_create_by!(name: "Other", categorizable_type: "Document") do |record|
        record.system = true
      end
    end

    after(:build) do |document|
      next if document.document_versions.any?

      version = document.document_versions.build
      version.file.attach(
        io: StringIO.new(Rails.root.join("spec/fixtures/files/sample.pdf").binread),
        filename: "sample.pdf",
        content_type: "application/pdf",
      )
    end
  end
end
