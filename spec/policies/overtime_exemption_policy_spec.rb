require "rails_helper"

RSpec.describe OvertimeExemptionPolicy, type: :policy do
  it_behaves_like "an index-role scope", Setting

  {
    index?: :index,
    show?: :show,
    create?: :create,
    new?: :create,
    edit?: :update,
    update?: :update,
    destroy?: :destroy,
  }.each do |predicate, setting_action|
    describe "##{predicate}" do
      it "allows an admin" do
        expect(described_class.new(stub_admin_user, OvertimeExemption.new).public_send(predicate)).to be(true)
      end

      it "allows an employee granted #{setting_action} on Setting" do
        user = stub_employee_user(job_title_roles: [[setting_action, Setting]])

        expect(described_class.new(user, OvertimeExemption.new).public_send(predicate)).to be(true)
      end

      it "denies an employee holding only other Setting grants" do
        other_actions = %i[index show create update destroy] - [setting_action]
        user = stub_employee_user(job_title_roles: other_actions.map { |action| [action, Setting] })

        expect(described_class.new(user, OvertimeExemption.new).public_send(predicate)).to be(false)
      end

      it "denies a client" do
        expect(described_class.new(stub_client_user, OvertimeExemption.new).public_send(predicate)).to be(false)
      end
    end
  end
end
