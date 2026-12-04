require "rails_helper"

RSpec.describe CompanyPolicy, type: :policy do
  it_behaves_like "an index-role scope", Setting
end
