# frozen_string_literal: true

require "rails_helper"

# == Schema Information
#
# Table name: matching_tags
#
#  id          :uuid             not null, primary key
#  active      :boolean          default(TRUE), not null
#  description :text
#  name        :string           not null
#  position    :integer          default(0), not null
#  slug        :string           not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#
# Indexes
#
#  index_matching_tags_on_active  (active)
#  index_matching_tags_on_name    (name) UNIQUE
#  index_matching_tags_on_slug    (slug) UNIQUE
#
RSpec.describe MatchingTag do
  describe "#remove" do
    it "destroys a tag that no record carries" do
      tag = create(:matching_tag)

      expect(tag.remove).to eq(:destroyed)
      expect(described_class.exists?(tag.id)).to be(false)
    end

    it "archives a tag a client or employee carries so the tagging survives" do
      client_tag = create(:matching_tag)
      employee_tag = create(:matching_tag)
      create(:client_matching_tagging, matching_tag: client_tag)
      create(:employee_matching_tagging, matching_tag: employee_tag)

      expect(client_tag.remove).to eq(:archived)
      expect(employee_tag.remove).to eq(:archived)
      expect(client_tag.reload.active).to be(false)
      expect(employee_tag.reload.active).to be(false)
      expect(Client::MatchingTagging.where(matching_tag: client_tag)).to exist
    end
  end

  describe ".assignable_for" do
    it "allows active tags and archived tags already on the record" do
      active = create(:matching_tag)
      kept_archived = create(:matching_tag, :archived)
      new_archived = create(:matching_tag, :archived)

      assignable = described_class.assignable_for([kept_archived], [active.id, kept_archived.id, new_archived.id])

      expect(assignable).to contain_exactly(active, kept_archived)
    end
  end
end
