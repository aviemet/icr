# frozen_string_literal: true

unless MatchingTag.exists?
  [
    "Pets in home",
    "Smoking household",
    "Overnight stays",
    "Heavy lifting / transfers",
    "Driver with own vehicle",
    "Public transit only",
    "Female attendant",
    "Male attendant",
    "Bilingual Spanish",
  ].each_with_index do |name, position|
    MatchingTag.create!(name: name, position: position)
  end
end

Rails.logger.info "[seeds] matching tags"
