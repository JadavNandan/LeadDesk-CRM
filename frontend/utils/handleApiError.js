const handleApiError = (error, fallbackMessage = "Something went wrong.") => {
  if (!error.response) {
    return "Unable to connect to the server. Please check your internet connection.";
  }

  return error.response.data?.message || fallbackMessage;
};

export default handleApiError;
