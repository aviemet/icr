RSpec.shared_context "with leave service types" do
  before do
    Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
    %w[vacation sick].each do |slug|
      ServiceType.find_or_create_by!(slug: slug) do |service_type|
        service_type.name = slug.capitalize
        service_type.system = true
        service_type.billable = false
        service_type.payable = true
        service_type.color = "#B45309"
        service_type.position = 0
      end
    end
  end
end
