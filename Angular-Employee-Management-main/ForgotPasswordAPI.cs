// Add this method to your TokenController.cs

[HttpPost("forgot-password")]
public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
{
    try
    {
        // Check if email exists in Employee table
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e => e.Email.ToLower() == request.Email.ToLower());

        if (employee == null)
        {
            return BadRequest(new { message = "Email not found" });
        }

        // Generate a simple reset token (in production, use more secure method)
        var resetToken = Guid.NewGuid().ToString();
        var resetExpiry = DateTime.UtcNow.AddHours(1); // Token expires in 1 hour

        // Store reset token in database (you may need to add these fields to Employee table)
        employee.ResetToken = resetToken;
        employee.ResetTokenExpiry = resetExpiry;
        
        await _context.SaveChangesAsync();

        // In a real application, you would send an email here
        // For now, just return success message
        return Ok(new { 
            message = "Password reset instructions have been sent to your email.",
            // For testing purposes, include the token (remove in production)
            resetToken = resetToken 
        });
    }
    catch (Exception ex)
    {
        return StatusCode(500, new { message = "An error occurred while processing your request." });
    }
}

// Add this class for the request model
public class ForgotPasswordRequest
{
    public string Email { get; set; }
}

// You'll also need to add these properties to your Employee model:
// public string? ResetToken { get; set; }
// public DateTime? ResetTokenExpiry { get; set; }