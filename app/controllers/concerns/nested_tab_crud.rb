module NestedTabCrud
  extend ActiveSupport::Concern

  private

  def nested_tab_create
    authorize_nested_owner_update!
    before_nested_tab_persist
    nested_tab_record.assign_attributes(nested_create_params)
    after_nested_tab_assign
    persist_nested_tab(nested_tab_record.save)
  end

  def nested_tab_update
    authorize_nested_owner_update!
    before_nested_tab_persist
    persist_nested_tab(nested_tab_record.update(nested_tab_params))
  end

  def nested_tab_destroy
    authorize_nested_owner_update!
    nested_tab_record.destroy!
    redirect_nested_tab
  end

  def persist_nested_tab(success)
    if nested_tab_persist_errors? && !success
      redirect_nested_tab_errors
    else
      redirect_nested_tab
    end
  end

  def nested_create_params
    nested_tab_params
  end

  def nested_tab_persist_errors?
    false
  end

  def before_nested_tab_persist; end

  def after_nested_tab_assign; end

  def redirect_nested_tab
    redirect_to nested_tab_path
  end

  def redirect_nested_tab_errors
    redirect_to nested_tab_path, inertia: { errors: nested_tab_record.errors }
  end

  def nested_tab_path
    raise NotImplementedError
  end
end
