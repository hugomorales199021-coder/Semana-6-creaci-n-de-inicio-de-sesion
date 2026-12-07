using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly string _secretKey = "ClaveSuperSecretaDeAlMenos32Caracteres1234!";

    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        // Validación simple (en producción, consulta tu base de datos y hashea la clave)
        if (request.Username == "admin" && request.Password == "1234")
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(_secretKey);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[] { new Claim(ClaimTypes.Name, request.Username) }),
                Expires = DateTime.UtcNow.AddHours(2),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key), 
                    SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);

            return Ok(new
            {
                username = request.Username,
                token = tokenHandler.WriteToken(token)
            });
        }

        return Unauthorized(new { message = "Credenciales incorrectas" });
    }

    // Endpoint protegido: .NET validará automáticamente el token recibido
    [Authorize]
    [HttpGet("validar-sesion")]
    public IActionResult ValidarSesion()
    {
        var username = User.Identity?.Name;
        return Ok(new { valida = true, usuario = username });
    }
}

public record LoginRequest(string Username, string Password);
