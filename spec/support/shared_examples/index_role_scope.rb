RSpec.shared_examples "an index-role scope" do |resource_class|
  let(:relation) { instance_double(ActiveRecord::Relation, all: :everything, none: :nothing) }

  def resolve_for(user)
    described_class::Scope.new(user, relation).resolve
  end

  it "returns everything for an admin" do
    expect(resolve_for(stub_admin_user)).to eq(:everything)
  end

  it "returns everything for an employee whose job title can index the resource" do
    user = stub_employee_user(job_title_roles: [[:index, resource_class]])

    expect(resolve_for(user)).to eq(:everything)
  end

  it "returns nothing for an employee without the index grant" do
    user = stub_employee_user(job_title_roles: [[:show, resource_class]])

    expect(resolve_for(user)).to eq(:nothing)
  end

  it "returns nothing for a client" do
    expect(resolve_for(stub_client_user)).to eq(:nothing)
  end

  it "returns nothing for a user without a person" do
    user = instance_double(User, has_role?: false, person: nil)

    expect(resolve_for(user)).to eq(:nothing)
  end
end
