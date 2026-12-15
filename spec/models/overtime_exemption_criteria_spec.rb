require "rails_helper"

RSpec.describe OvertimeExemption, type: :model do
  def exemption_for(field, operator, value)
    described_class.new(name: "Rule", criteria: [{ field => { "operator" => operator, "value" => value } }])
  end

  def shift_at(start_time: "09:00", end_time: "17:00", duration_hours: 8, slug: "regular")
    instance_double(
      Shift,
      service_type: instance_double(ServiceType, slug: slug),
      start_time: Time.zone.parse(start_time),
      end_time: Time.zone.parse(end_time),
      duration_hours: duration_hours,
    )
  end

  describe "service_type operators" do
    {
      ["equals", "regular"] => { "regular" => true, "standby" => false },
      ["not_equals", "regular"] => { "regular" => false, "standby" => true },
      ["in", %w[regular sleep]] => { "regular" => true, "sleep" => true, "standby" => false },
    }.each do |(operator, value), expectations|
      expectations.each do |slug, expected|
        it "#{operator} #{value.inspect} against #{slug} is #{expected}" do
          expect(exemption_for("service_type", operator, value).matches?(shift_at(slug: slug))).to be(expected)
        end
      end
    end
  end

  describe "time operators" do
    {
      ["start_time", "equals", "09:00"] => { "09:00" => true, "09:01" => false },
      ["start_time", "before", "09:00"] => { "08:59" => true, "09:00" => false },
      ["start_time", "after", "09:00"] => { "09:01" => true, "09:00" => false },
      ["start_time", "between", %w[09:00 17:00]] => { "09:00" => true, "12:00" => true, "17:00" => true, "17:01" => false, "08:59" => false },
      ["start_time", "between", %w[22:00 06:00]] => { "23:00" => true, "02:00" => true, "12:00" => false },
    }.each do |(field, operator, value), expectations|
      expectations.each do |clock, expected|
        it "#{field} #{operator} #{value.inspect} for #{clock} is #{expected}" do
          expect(exemption_for(field, operator, value).matches?(shift_at(start_time: clock))).to be(expected)
        end
      end
    end

    it "evaluates end_time independently of start_time" do
      exemption = exemption_for("end_time", "after", "20:00")

      expect(exemption.matches?(shift_at(start_time: "12:00", end_time: "21:00"))).to be(true)
      expect(exemption.matches?(shift_at(start_time: "12:00", end_time: "19:00"))).to be(false)
    end
  end

  describe "duration operators" do
    {
      ["equals", 8] => { 8 => true, 7.5 => false },
      ["greater_than", 8] => { 8.5 => true, 8 => false },
      ["less_than", 8] => { 7.5 => true, 8 => false },
      ["greater_than_equal", 8] => { 8 => true, 7.9 => false },
      ["less_than_equal", 8] => { 8 => true, 8.1 => false },
      ["between", [6, 8]] => { 6 => true, 8 => true, 5.9 => false, 8.1 => false },
    }.each do |(operator, value), expectations|
      expectations.each do |hours, expected|
        it "duration #{operator} #{value.inspect} for #{hours} is #{expected}" do
          expect(exemption_for("duration", operator, value).matches?(shift_at(duration_hours: hours))).to be(expected)
        end
      end
    end
  end

  describe "group semantics" do
    it "requires every field in a group and accepts any group" do
      exemption = described_class.new(
        name: "Rule",
        criteria: [
          { "service_type" => { "operator" => "equals", "value" => "sleep" }, "duration" => { "operator" => "greater_than_equal", "value" => 8 } },
          { "service_type" => { "operator" => "equals", "value" => "standby" } },
        ],
      )

      expect(exemption.matches?(shift_at(slug: "sleep", duration_hours: 8))).to be(true)
      expect(exemption.matches?(shift_at(slug: "sleep", duration_hours: 4))).to be(false)
      expect(exemption.matches?(shift_at(slug: "standby", duration_hours: 1))).to be(true)
    end
  end

  describe "validation" do
    def errors_for(criteria)
      exemption = described_class.new(name: "Rule", criteria: criteria)
      exemption.valid?
      exemption.errors[:criteria]
    end

    it "accepts well-formed criteria" do
      expect(errors_for([{ "duration" => { "operator" => "between", "value" => [1, 2] } }])).to be_empty
    end

    it "coerces numeric strings for duration before validating" do
      exemption = described_class.new(name: "Rule", criteria: [{ "duration" => { "operator" => "greater_than", "value" => "8.5" } }])

      expect(exemption).to be_valid
      expect(exemption.criteria.first.dig("duration", "value")).to eq(8.5)
    end

    it "rejects an unknown field" do
      expect(errors_for([{ "color" => { "operator" => "equals", "value" => "red" } }])).to include(a_string_matching(/invalid field 'color'/))
    end

    it "rejects a missing operator or value" do
      expect(errors_for([{ "service_type" => { "operator" => "equals" } }])).to include(a_string_matching(/invalid conditions for 'service_type'/))
    end

    it "rejects an operator that does not belong to the field" do
      expect(errors_for([{ "duration" => { "operator" => "in", "value" => [1] } }])).to include(a_string_matching(/invalid operator 'in' for 'duration'/))
    end

    {
      "service_type equals with an array" => ["service_type", "equals", ["a"]],
      "service_type in with a string" => ["service_type", "in", "a"],
      "time with a malformed clock" => ["start_time", "after", "9am"],
      "time between with one entry" => ["start_time", "between", ["09:00"]],
      "duration with a non-number" => ["duration", "greater_than", "long"],
      "duration between with strings" => ["duration", "between", %w[a b]],
    }.each do |label, (field, operator, value)|
      it "rejects #{label}" do
        expect(errors_for([{ field => { "operator" => operator, "value" => value } }])).to include(a_string_matching(/invalid value for '#{field}'/))
      end
    end
  end
end
