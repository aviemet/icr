require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Employee records and assignments" do
  login_user(:admin)

  let(:employee) { create(:employee, :employed) }

  def tab_url(tab)
    employee_url(employee, tab: tab)
  end

  describe "pay rates" do
    it "creates, updates and destroys a rate, returning to the pay tab" do
      employee
      expect {
        post employee_pay_rates_url(employee), params: { pay_rate: { rate: "22.50", period: "hourly", starts_at: 1.day.ago } }
      }.to change { employee.pay_rates.count }.by(1)
      expect(response).to redirect_to(tab_url("pay"))

      pay_rate = employee.pay_rates.last
      expect(pay_rate.rate_cents).to eq(2250)

      put employee_pay_rate_url(employee, pay_rate), params: { pay_rate: { rate: "25.00" } }
      expect(response).to redirect_to(tab_url("pay"))
      expect(pay_rate.reload.rate_cents).to eq(2500)

      expect { delete employee_pay_rate_url(employee, pay_rate) }.to change { employee.pay_rates.count }.by(-1)
    end

    it "does not persist an invalid rate" do
      employee
      expect {
        post employee_pay_rates_url(employee), params: { pay_rate: { rate: "0", period: "hourly" } }
      }.not_to change(Employee::PayRate, :count)
      expect(response).to redirect_to(tab_url("pay"))
    end
  end

  describe "clearances" do
    it "creates, updates and destroys a clearance, returning to the credentials tab" do
      expect {
        post employee_clearances_url(employee), params: { clearance: { clearance_type: "tb", status: "pending" } }
      }.to change { employee.clearances.count }.by(1)
      expect(response).to redirect_to(tab_url("credentials"))

      clearance = employee.clearances.last
      put employee_clearance_url(employee, clearance), params: { clearance: { status: "cleared", cleared_on: "2024-03-01" } }
      expect(clearance.reload).to be_status_cleared
      expect(clearance.cleared_on).to eq(Date.new(2024, 3, 1))

      expect { delete employee_clearance_url(employee, clearance) }.to change { employee.clearances.count }.by(-1)
    end
  end

  describe "credentials" do
    it "creates, updates and destroys a credential, returning to the credentials tab" do
      expect {
        post employee_credentials_url(employee), params: { credential: { name: "CPR Card", credential_type: "cpr" } }
      }.to change { employee.credentials.count }.by(1)
      expect(response).to redirect_to(tab_url("credentials"))

      credential = employee.credentials.last
      put employee_credential_url(employee, credential), params: { credential: { number: "A-1" } }
      expect(credential.reload.number).to eq("A-1")

      expect { delete employee_credential_url(employee, credential) }.to change { employee.credentials.count }.by(-1)
    end

    it "does not persist a credential without a name" do
      expect {
        post employee_credentials_url(employee), params: { credential: { name: "", credential_type: "cpr" } }
      }.not_to change(Employee::Credential, :count)
    end
  end

  describe "managers" do
    let(:manager) { create(:employee, :employed) }

    it "assigns, updates and removes a manager, returning to the assignments tab" do
      expect {
        post employee_managers_url(employee), params: { employees_manager: { manager_id: manager.id, primary: true } }
      }.to change { employee.managers_employees_managers.count }.by(1)
      expect(response).to redirect_to(tab_url("assignments"))

      assignment = employee.managers_employees_managers.last
      expect(assignment.manager).to eq(manager)

      put employee_manager_url(employee, assignment), params: { employees_manager: { ends_at: 1.day.from_now } }
      expect(assignment.reload.ends_at).to be_present

      expect { delete employee_manager_url(employee, assignment) }.to change { employee.managers_employees_managers.count }.by(-1)
    end

    it "refuses to make an employee their own manager" do
      expect {
        post employee_managers_url(employee), params: { employees_manager: { manager_id: employee.id } }
      }.not_to change(Employee::EmployeesManager, :count)
    end
  end

  describe "client managers" do
    let(:client) { create(:client) }

    it "assigns the employee as facilitator for the client" do
      expect {
        post employee_client_managers_url(employee), params: { clients_manager: { client_id: client.id } }
      }.to change { employee.clients_managers.count }.by(1)

      expect(response).to redirect_to(tab_url("assignments"))
      expect(employee.clients_managers.last.client).to eq(client)
    end

    it "keeps one active facilitator per client" do
      create(:clients_manager, client: client)

      expect {
        post employee_client_managers_url(employee), params: { clients_manager: { client_id: client.id } }
      }.not_to change(ClientsManager, :count)
      expect(response).to redirect_to(tab_url("assignments"))
    end

    it "ends and removes an assignment" do
      assignment = create(:clients_manager, manager: employee, client: client)

      put employee_client_manager_url(employee, assignment), params: { clients_manager: { ends_at: 1.day.from_now } }
      expect(assignment.reload.ends_at).to be_present

      expect { delete employee_client_manager_url(employee, assignment) }.to change { employee.clients_managers.count }.by(-1)
    end
  end

  describe "client attendants" do
    let(:client) { create(:client) }

    it "assigns the employee as an attendant" do
      expect {
        post employee_client_attendants_url(employee), params: { clients_attendant: { client_id: client.id, role: "backup" } }
      }.to change { employee.clients_attendants.count }.by(1)

      expect(response).to redirect_to(tab_url("assignments"))
      expect(employee.clients_attendants.last).to be_role_backup
    end

    it "rejects a duplicate assignment and surfaces errors" do
      create(:clients_attendant, attendant: employee, client: client)

      expect {
        post employee_client_attendants_url(employee), params: { clients_attendant: { client_id: client.id } }
      }.not_to change(ClientsAttendant, :count)
      expect(response).to redirect_to(tab_url("assignments"))
    end

    it "updates the role, rejects an invalid role, and removes the assignment" do
      assignment = create(:clients_attendant, attendant: employee, client: client)

      put employee_client_attendant_url(employee, assignment), params: { clients_attendant: { role: "backup" } }
      expect(assignment.reload).to be_role_backup

      put employee_client_attendant_url(employee, assignment), params: { clients_attendant: { role: "bogus" } }
      expect(assignment.reload).to be_role_backup
      expect(response).to redirect_to(tab_url("assignments"))

      expect { delete employee_client_attendant_url(employee, assignment) }.to change { employee.clients_attendants.count }.by(-1)
    end
  end

  describe "images" do
    let(:upload) { fixture_file_upload(Rails.root.join("spec/fixtures/files/sample.png"), "image/png") }

    it "attaches, ignores an empty upload, and purges" do
      expect { post employee_images_url(employee), params: { image: upload } }.to change { employee.reload.images.count }.by(1)
      expect(response).to redirect_to(tab_url("documents"))

      expect { post employee_images_url(employee) }.not_to(change { employee.reload.images.count })

      expect { delete employee_image_url(employee, employee.images.first) }.to change { employee.reload.images.count }.by(-1)
    end
  end
end
