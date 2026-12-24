require "rails_helper"

RSpec.describe SettingPolicy, type: :policy do
  describe ".scope" do
    before do
      @admin_user = create(:user).tap { |user| user.add_role(:admin) }
      @employee = create(:employee, :employed)
      @employee_user = create(:user, person: create(:person, employee: @employee))
      @client = create(:client)
      @client_user = create(:user, person: create(:person, client: @client))
      @job_title = create(:job_title)
      @employee_with_permission = create(:employee, :employed)
      @employee_with_permission.assign_job_title(@job_title)
      @employee_with_permission.reload
      @employee_user_with_permission = create(:user, person: create(:person, employee: @employee_with_permission))
    end

    it "returns all settings for admin" do
      Setting.company_name = "Visible"

      expect(Pundit.policy_scope(@admin_user, Setting).pluck(:var)).to include("company_name")
    end

    it "returns all settings for employee with index permission" do
      Setting.company_name = "Visible"
      @job_title.add_role(:index, Setting)
      @employee_with_permission.reload

      scope = Pundit.policy_scope(@employee_user_with_permission, Setting)
      expect(scope.pluck(:var)).to include("company_name")
    end

    it "returns none for employee without permission" do
      Setting.company_name = "Hidden"

      scope = Pundit.policy_scope(@employee_user, Setting)
      expect(scope.count).to eq(0)
    end

    it "returns none for client" do
      Setting.company_name = "Hidden"

      scope = Pundit.policy_scope(@client_user, Setting)
      expect(scope.count).to eq(0)
    end
  end

  permissions :index? do
    it "allows admin to index" do
      expect(described_class.new(stub_admin_user, Setting.new)).to authorize(:index)
    end
  end

  permissions :show? do
    it "allows admin to show" do
      expect(described_class.new(stub_admin_user, Setting.new)).to authorize(:show)
    end

    it "allows a title with Setting index to show without a show grant" do
      user = stub_employee_user(job_title_roles: [[:index, Setting]])
      policy = described_class.new(user, Setting.new)

      expect(policy).to authorize(:show)
      expect(policy).not_to authorize(:update)
    end

    it "denies a title without Setting index" do
      expect(described_class.new(stub_employee_user, Setting.new)).not_to authorize(:show)
    end
  end
end
