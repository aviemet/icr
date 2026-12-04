require "rails_helper"

RSpec.describe Employee::DepartmentPolicy, type: :policy do
  it_behaves_like "an index-role scope", Employee::Department
end
