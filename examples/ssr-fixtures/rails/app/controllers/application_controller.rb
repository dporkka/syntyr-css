class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception
  def reject
    head :method_not_allowed
  end
end
