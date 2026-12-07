class Settings::EventCategoriesController < ApplicationController
  include SettingsAccess

  # @route GET /settings/calendar/event_categories (settings_event_categories)
  def index
    authorize Category

    render inertia: "Settings/Calendar/EventCategories", props: {
      categories: -> { event_categories.order(:name).render },
    }
  end

  # @route POST /settings/calendar/event_categories (settings_event_categories)
  def create
    category = Category.new(category_params)
    category.categorizable_type = "Calendar::Event"
    category.system = false
    authorize category

    if category.save
      redirect_to settings_event_categories_path, notice: t("templates.controllers.notices.created", model: Category.model_name.human)
    else
      redirect_to settings_event_categories_path, inertia: { errors: category.errors }
    end
  end

  # @route PATCH /settings/calendar/event_categories/:slug (settings_event_category)
  # @route PUT /settings/calendar/event_categories/:slug (settings_event_category)
  def update
    category = find_category
    authorize category

    attributes = category.system? ? params.expect(category: [:counts_toward_coverage]) : category_params(:active)

    if category.update(attributes)
      redirect_to settings_event_categories_path, notice: t("templates.controllers.notices.updated", model: Category.model_name.human)
    else
      redirect_to settings_event_categories_path, inertia: { errors: category.errors }
    end
  end

  # @route DELETE /settings/calendar/event_categories/:slug (settings_event_category)
  def destroy
    category = find_category
    authorize category

    case category.remove
    when :destroyed, :archived
      redirect_to settings_event_categories_path, notice: t("templates.controllers.notices.destroyed", model: Category.model_name.human)
    else
      redirect_to settings_event_categories_path, alert: category.errors.full_messages.to_sentence.presence || t("categories.errors.system_protected")
    end
  end

  private

  def event_categories
    Category.type("Calendar::Event").where.not(name: "Shift")
  end

  def find_category
    event_categories.find_by!(slug: params.expect(:slug))
  end

  def category_params(*extra)
    params.expect(category: [:name, :description, :counts_toward_coverage, *extra])
  end
end
