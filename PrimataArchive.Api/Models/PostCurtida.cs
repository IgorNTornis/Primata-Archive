using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PrimataArchive.Api.Models;

[Table("post_curtida")]
public class PostCurtida
{
    [Column("id_post"), DatabaseGenerated(DatabaseGeneratedOption.None)]
    public int IdPost { get; set; }

    [Column("id_usuario"), DatabaseGenerated(DatabaseGeneratedOption.None)]
    public int IdUsuario { get; set; }

    [Column("data_curtida")]
    public DateTime? DataCurtida { get; set; }
}
