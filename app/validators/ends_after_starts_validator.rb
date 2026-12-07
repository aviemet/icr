# frozen_string_literal: true

class EndsAfterStartsValidator < ActiveModel::EachValidator
  DEFAULT_MESSAGE = "must be after starts_at"

  def validate_each(record, attribute, value)
    starts = record.public_send(options.fetch(:starts, :starts_at))
    return if value.blank? || starts.blank?
    return if options[:allow_equal] ? value >= starts : value > starts

    record.errors.add(attribute, DEFAULT_MESSAGE)
  end
end
