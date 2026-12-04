# frozen_string_literal: true

class AddDescriptionAndCategoryToReportDefinitions < ActiveRecord::Migration[8.1]
  def change
    change_table :report_definitions, bulk: true do |t|
      t.text :description
      t.string :category
      t.index :category
    end
  end
end
