# frozen_string_literal: true

require "rails_helper"

RSpec.describe EndsAfterStartsValidator do
  let(:starts_at) { Time.zone.local(2026, 11, 20, 9, 0, 0) }

  def build_model(**options)
    Class.new do
      include ActiveModel::Model

      attr_accessor :starts_at, :ends_at

      def self.name = "EndsAfterStartsSubject"
    end.tap { |model| model.validates :ends_at, ends_after_starts: options.presence || true }
  end

  it "rejects an end equal to the start by default" do
    record = build_model.new(starts_at: starts_at, ends_at: starts_at)

    expect(record).not_to be_valid
    expect(record.errors[:ends_at]).to eq(["must be after starts_at"])
  end

  it "accepts an end equal to the start when allow_equal is set" do
    record = build_model(allow_equal: true).new(starts_at: starts_at, ends_at: starts_at)

    expect(record).to be_valid
  end

  it "rejects an end before the start even when allow_equal is set" do
    record = build_model(allow_equal: true).new(starts_at: starts_at, ends_at: starts_at - 1.minute)

    expect(record).not_to be_valid
  end

  it "skips a missing end or start" do
    expect(build_model.new(starts_at: starts_at, ends_at: nil)).to be_valid
    expect(build_model.new(starts_at: nil, ends_at: starts_at)).to be_valid
  end

  it "reads the start from the configured attribute" do
    model = Class.new do
      include ActiveModel::Model

      attr_accessor :began_at, :ends_at

      def self.name = "EndsAfterBeganSubject"
    end
    model.validates :ends_at, ends_after_starts: { starts: :began_at }

    expect(model.new(began_at: starts_at, ends_at: starts_at - 1.hour)).not_to be_valid
  end
end
