class Settings::CalendarCoverageCategoriesController < ApplicationController
  include SettingsAccess

  def update
    category = Category.type("Calendar::Event").find_by!(slug: params.expect(:slug))
    authorize category

    if category.update(params.expect(category: [:counts_toward_coverage]))
      redirect_to settings_calendar_path, notice: t("templates.controllers.notices.updated", model: Category.model_name.human)
    else
      redirect_to settings_calendar_path, inertia: { errors: category.errors }
    end
  end
end
