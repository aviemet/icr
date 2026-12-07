RSpec.shared_context "with frozen time" do
  around do |example|
    travel_to(Time.zone.local(2026, 11, 20, 12, 0, 0)) { example.run }
  end
end
