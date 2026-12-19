class Settings::MatchingTagsController < ApplicationController
  include SettingsAccess

  # @route GET /settings/matching_tags (settings_matching_tags)
  def index
    authorize MatchingTag

    render inertia: "Settings/MatchingTags", props: {
      matching_tags: -> {
        policy_scope(MatchingTag)
          .includes(:client_matching_taggings, :employee_matching_taggings)
          .order(active: :desc)
          .ordered
          .render(:index)
      },
    }
  end

  # @route POST /settings/matching_tags (settings_matching_tags)
  def create
    authorize MatchingTag

    matching_tag = MatchingTag.new(matching_tag_params)
    matching_tag.position = MatchingTag.maximum(:position).to_i + 1 if matching_tag.position.blank? || matching_tag.position.zero?

    if matching_tag.save
      redirect_to settings_matching_tags_path, notice: t("templates.controllers.notices.created", model: MatchingTag.model_name.human)
    else
      redirect_to settings_matching_tags_path, inertia: { errors: matching_tag.errors }
    end
  end

  # @route PATCH /settings/matching_tags/:slug (settings_matching_tag)
  # @route PUT /settings/matching_tags/:slug (settings_matching_tag)
  def update
    matching_tag = find_matching_tag
    authorize matching_tag

    if matching_tag.update(matching_tag_params)
      redirect_to settings_matching_tags_path, notice: t("templates.controllers.notices.updated", model: MatchingTag.model_name.human)
    else
      redirect_to settings_matching_tags_path, inertia: { errors: matching_tag.errors }
    end
  end

  # @route DELETE /settings/matching_tags/:slug (settings_matching_tag)
  def destroy
    matching_tag = find_matching_tag
    authorize matching_tag

    case matching_tag.remove
    when :destroyed
      redirect_to settings_matching_tags_path, notice: t("templates.controllers.notices.destroyed", model: MatchingTag.model_name.human)
    when :archived
      redirect_to settings_matching_tags_path, notice: t("matching_tags.notices.archived", name: matching_tag.name)
    else
      redirect_to settings_matching_tags_path, alert: matching_tag.errors.full_messages.to_sentence
    end
  end

  private

  def find_matching_tag
    MatchingTag.friendly.find(params.expect(:slug))
  end

  def matching_tag_params
    params.expect(matching_tag: [:name, :description, :active, :position])
  end
end
