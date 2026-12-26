require "rails_helper"

RSpec.describe "Evv::Review" do
  before { Flipper.enable(:evv_clock) }

  it "renders the review queue for a facilitator" do
    facilitator = create(:employee, :employed)
    create(:clients_manager, manager: facilitator, client: create(:client), starts_at: 1.year.ago)

    sign_in create(:user, person: facilitator.person)
    get evv_review_path

    expect(response).to have_http_status(:success)
    expect_inertia.to render_component "Evv/Review"
  end

  it "keeps an attendant out of the review queue" do
    attendant = create(:employee, :employed)

    sign_in create(:user, person: attendant.person)
    get evv_review_path

    expect(response).to have_http_status(:redirect)
  end

  describe "with a finished entry on a managed client" do
    let(:facilitator) { create(:employee, :employed) }
    let(:entry) do
      client = create(:client)
      create(:clients_manager, manager: facilitator, client: client, starts_at: 1.year.ago)
      attendant = create(:employee, :employed)
      starts_at = Time.zone.local(2026, 12, 2, 9)
      shift = create_shift_event(employee: attendant, client: client, starts_at: starts_at, ends_at: starts_at + 4.hours).shift
      ClockEntry.create!(
        shift: shift, employee: attendant, status: "needs_review",
        clocked_in_at: starts_at + 42.seconds, clocked_out_at: starts_at + 5.hours,
      )
    end

    before { sign_in create(:user, person: facilitator.person) }

    it "approves the recorded times without a revision reason" do
      patch reconcile_evv_entry_path(entry), params: { verify: true }

      expect(entry.reload).to be_verified
      expect(entry.reconciled_starts_at).to be_nil
      expect(entry.effective_starts_at.sec).to eq(42)
    end

    it "opens a verified entry when payroll links to it" do
      entry.update!(status: "verified")

      get evv_review_path
      expect(inertia.props[:entries]).to be_empty

      get evv_review_path(entry: entry.id)
      expect(inertia.props[:entries].map { |row| row.with_indifferent_access[:id] }).to eq([entry.id])
    end

    it "refuses unreadable times" do
      patch reconcile_evv_entry_path(entry),
        params: { verify: true, reconciled_ends_at: "25:99", revision_reason_code: "Forgot to clock out" }

      expect(flash[:alert]).to include(message: I18n.t("evv.errors.invalid_time"))
      expect(entry.reload).to be_needs_review
    end
  end

  describe "missing punches" do
    let(:facilitator) { create(:employee, :employed) }
    let(:managed_client) { create(:client).tap { |client| create(:clients_manager, manager: facilitator, client: client, starts_at: 1.year.ago) } }

    before { sign_in create(:user, person: facilitator.person) }

    def missed_shift(client, employee: create(:employee, :employed), starts_at: 1.day.ago)
      create_shift_event(employee: employee, client: client, starts_at: starts_at, ends_at: starts_at + 3.hours).shift
    end

    def enter_times(shift)
      post evv_shift_entry_path(shift), params: {
        starts_at: shift.starts_at.iso8601, ends_at: shift.ends_at.iso8601, revision_reason_code: "Forgot to clock in",
      }
    end

    def listed_ids(**params)
      get evv_review_path(**params)
      inertia.props[:missed_visits].map { |row| row.with_indifferent_access[:id] }
    end

    it "lists and records exactly the visits the facilitator may review" do
      managed = missed_shift(managed_client)
      own = missed_shift(managed_client, employee: facilitator, starts_at: 30.hours.ago)
      unmanaged = missed_shift(create(:client))

      expect(listed_ids).to eq([managed.id])
      expect(listed_ids(shift: unmanaged.id)).to be_empty

      [managed, own, unmanaged].each { |shift| enter_times(shift) }

      expect(managed.reload.clock_entry).to be_verified
      expect([own, unmanaged].map { |shift| shift.reload.clock_entry }).to all(be_nil)
    end

    it "opens the one shift payroll links to" do
      linked = missed_shift(managed_client)
      missed_shift(managed_client, starts_at: 30.hours.ago)

      expect(listed_ids(shift: linked.id)).to eq([linked.id])
    end
  end
end
