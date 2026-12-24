require "rails_helper"

RSpec.describe Notifications::Audience do
  def staff(job_title = create(:job_title))
    employee = create(:employee, :employed, employment_job_title: job_title)
    [create(:user, person: employee.person), employee]
  end

  def rule(*recipients)
    NotificationRule.for("scheduling_alert").tap do |record|
      record.recipients.destroy_all
      recipients.each { |recipient| record.recipients.create!(**recipient) }
      record.recipients.reload
    end
  end

  it "resolves the client's current facilitator with that row's channels" do
    client = create(:client)
    facilitator_user, facilitator = staff
    former_user, former = staff
    create(:clients_manager, manager: facilitator, client:, starts_at: 1.month.ago)
    create(:clients_manager, manager: former, client: create(:client), starts_at: 1.month.ago)

    audience = described_class.call(rule({ relationship: "client_facilitator", channels: %w[bell email sms] }), client:)

    expect(audience).to eq(facilitator_user => %w[bell email sms])
    expect(audience).not_to have_key(former_user)
  end

  it "resolves the employee involved" do
    acting_user, acting = staff

    audience = described_class.call(rule({ relationship: "acting_employee", channels: ["bell"] }), employee: acting)

    expect(audience).to eq(acting_user => ["bell"])
  end

  it "resolves the on-call holder at the given time" do
    holder_user, holder = staff
    allow(OnCall::CurrentAssignment).to receive(:call).and_return(OnCall::CurrentAssignment::Assignment.new(employee: holder))

    expect(described_class.call(rule({ relationship: "on_call", channels: ["bell"] }))).to eq(holder_user => ["bell"])
  end

  it "adds administrators" do
    admin = create(:user, :admin)

    expect(described_class.call(rule({ relationship: "admins", channels: ["email"] }))).to include(admin => ["email"])
  end

  it "adds actively employed holders of the chosen job title and skips former employees" do
    job_title = create(:job_title)
    current_user, = staff(job_title)
    former = create(:employee, :terminated, employment_job_title: job_title)
    former_user = create(:user, person: former.person)

    audience = described_class.call(rule({ job_title:, channels: ["bell"] }))

    expect(audience).to include(current_user => ["bell"])
    expect(audience).not_to have_key(former_user)
  end

  it "gives the facilitator every channel and director-title holders only the bell" do
    client = create(:client)
    facilitator_user, facilitator = staff
    director_title = create(:job_title)
    director_user, = staff(director_title)
    create(:clients_manager, manager: facilitator, client:, starts_at: 1.month.ago)

    audience = described_class.call(
      rule(
        { relationship: "client_facilitator", channels: %w[bell email sms] },
        { job_title: director_title, channels: ["bell"] },
      ),
      client:,
    )

    expect(audience).to eq(facilitator_user => %w[bell email sms], director_user => ["bell"])
  end

  it "unions channels when a user matches more than one row" do
    job_title = create(:job_title)
    client = create(:client)
    facilitator_user, facilitator = staff(job_title)
    create(:clients_manager, manager: facilitator, client:, starts_at: 1.month.ago)

    audience = described_class.call(
      rule(
        { relationship: "client_facilitator", channels: ["bell"] },
        { job_title:, channels: ["email"] },
      ),
      client:,
    )

    expect(audience).to eq(facilitator_user => %w[bell email])
  end
end
