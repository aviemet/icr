class Client::Isps::PersistedSerializer < Client::IspSerializer
  include Persisted

  belongs_to :isp_template, serializer: IspTemplates::OptionsSerializer, optional: true
  has_many :objectives, serializer: Client::IspObjectives::PersistedSerializer
  has_many :reviews, serializer: Client::IspReviews::PersistedSerializer
end
