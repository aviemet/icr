class Api::CategoriesController < Api::ApiController
  expose :categories, -> {
    if params[:category_type]
      Category.where(categorizable_type: params[:category_type])
    else
      Category
    end
  }
  expose :category, id: ->{ params[:slug] }, scope: ->{ Category }, find_by: :slug

  strong_params :category, permit: [:name, :categorizable_type, :description]

  # @route GET /api/options/categories/:category_type (api_category_options)
  def options
    authorize Category, :index?
    visible = categories.active
    visible = visible.or(categories.where(slug: params[:include])) if params[:include].present?
    render json: visible.render(:options)
  end

  # @route POST /api/categories (api_categories)
  def create
    authorize Category
    category.assign_attributes(category_params)

    if category.save
      render json: category.render, status: :created
    else
      render json: { errors: category.errors }, status: :unprocessable_content
    end
  end

  # @route PATCH /api/categories/:slug (api_category)
  # @route PUT /api/categories/:slug (api_category)
  def update
    authorize category
    if category.update(category_params)
      render json: category.render, status: :ok
    else
      render json: { errors: category.errors }, status: :unprocessable_content
    end
  end

  # @route DELETE /api/categories/:slug (api_category)
  def destroy
    authorize category
    if category.destroy
      head :no_content
    else
      render json: { errors: category.errors }, status: :unprocessable_content
    end
  end
end
