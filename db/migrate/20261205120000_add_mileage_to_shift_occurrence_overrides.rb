# frozen_string_literal: true

class AddMileageToShiftOccurrenceOverrides < ActiveRecord::Migration[8.0]
  def change
    add_column :shift_occurrence_overrides, :mileage, :decimal, precision: 8, scale: 2
  end
end
